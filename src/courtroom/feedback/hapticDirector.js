/**
 * Module: src/courtroom/feedback/hapticDirector.js
 *
 * Translates semantic feedback patterns into Expo haptic calls.
 * Every call is enhancement-only, web-safe and isolated from gameplay state transitions.
 */
import * as Haptics from 'expo-haptics';
import { Platform } from 'react-native';

const impactStyleByName = Object.freeze({
  light: Haptics.ImpactFeedbackStyle.Light,
  medium: Haptics.ImpactFeedbackStyle.Medium,
  heavy: Haptics.ImpactFeedbackStyle.Heavy,
});

// Short patterns make milestones recognisable without turning routine taps into
// constant vibration. Delays are deliberately below a tenth of a second.
const hapticPatternByName = Object.freeze({
  evidenceSolved: [
    { action: 'medium' },
    { delay: 45 },
    { action: 'success' },
  ],
  connectionBuilt: [
    { action: 'light' },
    { delay: 35 },
    { action: 'medium' },
    { delay: 45 },
    { action: 'success' },
  ],
  objectionSustained: [
    { action: 'heavy' },
    { delay: 55 },
    { action: 'success' },
  ],
  chainLocked: [
    { action: 'medium' },
    { delay: 45 },
    { action: 'heavy' },
    { delay: 65 },
    { action: 'success' },
  ],
  theoryFiled: [{ action: 'heavy' }],
  verdictSuccess: [
    { action: 'heavy' },
    { delay: 70 },
    { action: 'success' },
  ],
  verdictWarning: [
    { action: 'medium' },
    { delay: 60 },
    { action: 'heavy' },
  ],
  verdictFailure: [
    { action: 'heavy' },
    { delay: 70 },
    { action: 'error' },
  ],
});

let hapticsEnabled = true;

function wait(milliseconds) {
  return new Promise((resolve) => setTimeout(resolve, milliseconds));
}

async function performHaptic(action) {
  if (!hapticsEnabled || Platform.OS === 'web') return;

  if (action === 'selection') {
    await Haptics.selectionAsync();
    return;
  }
  if (action === 'success' || action === 'error') {
    await Haptics.notificationAsync(
      action === 'success'
        ? Haptics.NotificationFeedbackType.Success
        : Haptics.NotificationFeedbackType.Error,
    );
    return;
  }
  await Haptics.impactAsync(
    impactStyleByName[action] ?? action ?? Haptics.ImpactFeedbackStyle.Light,
  );
}

export function setHapticFeedbackEnabled(enabled) {
  hapticsEnabled = enabled;
}

export async function runHapticPattern(patternName) {
  if (!hapticsEnabled || Platform.OS === 'web') return;

  try {
    const pattern = hapticPatternByName[patternName] ?? [
      { action: patternName },
    ];
    for (const step of pattern) {
      if (step.delay) await wait(step.delay);
      if (step.action) await performHaptic(step.action);
    }
  } catch {
    // Native feedback must never interrupt or roll back a game transition.
  }
}

export function hapticImpact(style = 'light') {
  performHaptic(style).catch(() => {});
}

export function hapticSelection() {
  performHaptic('selection').catch(() => {});
}

export function hapticSuccess() {
  performHaptic('success').catch(() => {});
}

export function hapticError() {
  performHaptic('error').catch(() => {});
}
