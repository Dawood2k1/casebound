/**
 * Reviewed route expectations, independent of the engine's answer selectors.
 * IDs select visible controls; helpers resolve their labels from the real case
 * copy. Changing a solution must deliberately update this separate test oracle.
 */
export const evidenceAnswers = {
  'access-log': ['access-badge', 'access-sensor'],
  'incident-report': ['report-line-secure'],
  'relay-log': ['relay-cut'],
  'badge-fragment': ['fragment-line-photo'],
  'seal-photo': ['seal-photo-line-crest'],
  'seal-fibre': ['right', 'right', 'right', 'right'],
  'encore-incident-geometry': ['operator'],
  'encore-red-tool': ['tool-dust'],
  'encore-safety-tag': ['tag-time', 'tag-status'],
  'encore-manual-override-trace': ['override-trace', 'override-time'],
  'encore-doubled-stage-mark': ['mark-new', 'mark-time'],
  'encore-counterweight-gap': ['weight-edge', 'weight-time'],
  'encore-cue-console-history': ['console-command', 'console-time'],
  'encore-booth-sight-line': ['sight-ladder'],
  'encore-torn-cue-strip': ['strip-text'],
  'encore-prompt-book-page': ['book-cues'],
  'encore-rehearsal-photo': ['rehearsal-reference'],
  'encore-current-stage-photo': ['current-scenery', 'current-mark'],
  'encore-signed-manifest': ['manifest-position'],
  'encore-current-rail-photo': ['rail-position', 'rail-lock'],
};

export const journeys = [
  {
    name: 'Case 1 / Rowan', caseId: 'first-objection', seed: 0,
    scenario: 'guard-coverup', outcome: 'guard-acquittal',
    evidence: ['access-log', 'incident-report', 'relay-log', 'badge-fragment'],
    puzzleMoves: ['frame-21-17-42'],
    conclusions: [
      ['conclusion-badge-does-not-identify-amara', 'observation-badge-used-not-person', 'observation-copied-badge-no-identity'],
      ['conclusion-camera-story-unreliable', 'observation-camera-off-before-entry', 'observation-report-unverified'],
    ],
    claims: ['reasoning-vale-badge-claim', 'reasoning-vale-camera-claim'],
    events: ['event-guard-copy-badge', 'event-guard-cut-camera', 'event-guard-take-drive', 'event-guard-write-report'],
    proofs: [
      ['conclusion-badge-does-not-identify-amara'], ['observation-camera-off-before-entry'],
      ['conclusion-camera-story-unreliable'], ['observation-report-unverified'],
    ],
    weakProofIndexes: [1], weakOutcome: 'guard-mistrial',
  },
  {
    name: 'Case 1 / Nia', caseId: 'first-objection', seed: 1,
    scenario: 'clerk-coverup', outcome: 'clerk-acquittal',
    evidence: ['access-log', 'incident-report', 'seal-photo', 'seal-fibre'],
    puzzleMoves: [],
    conclusions: [
      ['conclusion-seal-was-replaced', 'observation-seal-original-direction', 'observation-seal-replaced-backwards'],
      ['conclusion-official-story-unreliable', 'conclusion-seal-was-replaced', 'observation-report-unverified'],
    ],
    claims: ['reasoning-ellis-report-claim', 'reasoning-ellis-seal-claim'],
    events: ['event-clerk-borrow-badge', 'event-clerk-open-cabinet', 'event-clerk-take-drive', 'event-clerk-control-report'],
    proofs: [
      ['observation-badge-used-not-person'], ['observation-seal-original-direction'],
      ['conclusion-seal-was-replaced'], ['conclusion-official-story-unreliable'],
    ],
    weakProofIndexes: [2], weakOutcome: 'clerk-mistrial',
  },
  {
    name: 'Case 2 / Mara', caseId: 'last-encore', seed: 0,
    scenario: 'override-coverup', outcome: 'encore-override-master',
    evidence: ['encore-incident-geometry', 'encore-red-tool', 'encore-safety-tag', 'encore-manual-override-trace', 'encore-cue-console-history', 'encore-booth-sight-line', 'encore-torn-cue-strip', 'encore-prompt-book-page'],
    puzzleMoves: [['right', 6], ['up', 4]],
    conclusions: [
      ['conclusion-encore-override-after-check', 'observation-encore-safety-tag', 'observation-encore-manual-override-trace', 'observation-encore-cue-console-history'],
      ['conclusion-encore-override-live-cue', 'observation-encore-manual-override-trace', 'observation-encore-torn-cue-strip', 'observation-encore-cue-console-history'],
    ],
    claims: ['reasoning-encore-ruth-change', 'reasoning-encore-mara-override'],
    events: ['event-encore-override-safe-check', 'event-encore-override-later-change', 'event-encore-override-live-cue', 'event-encore-override-mara-control', 'event-encore-override-tool-frame'],
    proofs: [
      ['observation-encore-safety-tag'], ['conclusion-encore-override-after-check'],
      ['conclusion-encore-override-live-cue'], ['observation-encore-torn-cue-strip', 'observation-encore-prompt-book-page'],
      ['observation-encore-red-tool', 'observation-encore-booth-sight-line'],
    ],
    weakProofIndexes: [1, 2], weakOutcome: 'encore-override-mistrial',
  },
  {
    name: 'Case 2 / Leo', caseId: 'last-encore', seed: 1,
    scenario: 'moved-mark', outcome: 'encore-mark-master',
    evidence: ['encore-incident-geometry', 'encore-red-tool', 'encore-safety-tag', 'encore-doubled-stage-mark', 'encore-cue-console-history', 'encore-booth-sight-line', 'encore-rehearsal-photo', 'encore-current-stage-photo'],
    puzzleMoves: [['left', 5], ['down', 5]],
    conclusions: [
      ['conclusion-encore-mark-after-check', 'observation-encore-safety-tag', 'observation-encore-doubled-stage-mark', 'observation-encore-current-stage-photo'],
      ['conclusion-encore-mark-photo-shift', 'observation-encore-doubled-stage-mark', 'observation-encore-rehearsal-photo', 'observation-encore-current-stage-photo'],
    ],
    claims: ['reasoning-encore-ruth-change', 'reasoning-encore-leo-mark'],
    events: ['event-encore-mark-safe-check', 'event-encore-mark-later-change', 'event-encore-mark-impact-path', 'event-encore-mark-leo-control', 'event-encore-mark-tool-frame'],
    proofs: [
      ['observation-encore-safety-tag'], ['conclusion-encore-mark-after-check'],
      ['conclusion-encore-mark-photo-shift', 'observation-encore-cue-console-history'],
      ['observation-encore-doubled-stage-mark'], ['observation-encore-red-tool', 'observation-encore-booth-sight-line'],
    ],
    weakProofIndexes: [1, 2], weakOutcome: 'encore-mark-mistrial',
  },
  {
    name: 'Case 2 / Adrian', caseId: 'last-encore', seed: 2,
    scenario: 'counterweight-fraud', outcome: 'encore-weight-master',
    evidence: ['encore-incident-geometry', 'encore-red-tool', 'encore-safety-tag', 'encore-counterweight-gap', 'encore-cue-console-history', 'encore-booth-sight-line', 'encore-signed-manifest', 'encore-current-rail-photo'],
    puzzleMoves: [['right', 5], ['down', 5]],
    conclusions: [
      ['conclusion-encore-weight-after-check', 'observation-encore-safety-tag', 'observation-encore-counterweight-gap', 'observation-encore-current-rail-photo'],
      ['conclusion-encore-weight-manifest-mismatch', 'observation-encore-counterweight-gap', 'observation-encore-signed-manifest', 'observation-encore-current-rail-photo'],
    ],
    claims: ['reasoning-encore-ruth-change', 'reasoning-encore-adrian-rail'],
    events: ['event-encore-weight-safe-check', 'event-encore-weight-later-change', 'event-encore-weight-unstable-cue', 'event-encore-weight-adrian-control', 'event-encore-weight-tool-frame'],
    proofs: [
      ['observation-encore-safety-tag'], ['conclusion-encore-weight-after-check'],
      ['conclusion-encore-weight-manifest-mismatch', 'observation-encore-cue-console-history'],
      ['observation-encore-signed-manifest', 'observation-encore-current-rail-photo'],
      ['observation-encore-red-tool', 'observation-encore-booth-sight-line'],
    ],
    weakProofIndexes: [1, 2], weakOutcome: 'encore-weight-mistrial',
  },
];
