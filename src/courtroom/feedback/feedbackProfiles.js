/**
 * Module: src/courtroom/feedback/feedbackProfiles.js
 *
 * Defines the shared visual and tactile vocabulary for important case milestones.
 * Phase components emit semantic cue names instead of choosing colours, copy or vibration patterns.
 */
const profiles = {
  evidenceSolved: {
    label: 'EVIDENCE LOCKED',
    detail: 'A raw fact is now part of your defence',
    marker: '01',
    tone: 'teal',
    haptic: 'evidenceSolved',
  },
  connectionBuilt: {
    label: 'THEORY FORMED',
    detail: 'Separate observations now support one claim',
    marker: '+',
    tone: 'amber',
    haptic: 'connectionBuilt',
  },
  objectionSustained: {
    label: 'OBJECTION SUSTAINED',
    detail: 'The witness statement cannot survive your proof',
    marker: '!',
    tone: 'amber',
    haptic: 'objectionSustained',
  },
  chainLocked: {
    label: 'CAUSAL CHAIN LOCKED',
    detail: 'Events and evidence now tell the same story',
    marker: '->',
    tone: 'teal',
    haptic: 'chainLocked',
  },
  theoryFiled: {
    label: 'CLOSING THEORY FILED',
    detail: 'Your complete defence is now before the court',
    marker: '§',
    tone: 'amber',
    haptic: 'theoryFiled',
  },
  verdictSuccess: {
    label: 'JUDGMENT DELIVERED',
    detail: 'Your reasoning changed the outcome',
    marker: '✓',
    tone: 'teal',
    haptic: 'verdictSuccess',
  },
  verdictWarning: {
    label: 'JUDGMENT DELIVERED',
    detail: 'The court accepted only part of your theory',
    marker: '—',
    tone: 'amber',
    haptic: 'verdictWarning',
  },
  verdictFailure: {
    label: 'JUDGMENT DELIVERED',
    detail: 'The defence failed to remove the court’s doubt',
    marker: '×',
    tone: 'danger',
    haptic: 'verdictFailure',
  },
};

export const feedbackCueByName = Object.freeze(profiles);

export function getFeedbackCue(cueName) {
  return feedbackCueByName[cueName] ?? null;
}

