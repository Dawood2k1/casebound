/**
 * QA2 hardware-failure boundary: the real director must tolerate unavailable
 * haptics, honour an off switch during a pattern, and do nothing on the web.
 */
import { Platform } from 'react-native';
import * as Haptics from 'expo-haptics';
import { runHapticPattern, setHapticFeedbackEnabled } from '../src/courtroom/feedback/hapticDirector';

jest.mock('expo-haptics', () => ({
  ImpactFeedbackStyle: { Light: 'light', Medium: 'medium', Heavy: 'heavy' },
  NotificationFeedbackType: { Success: 'success', Error: 'error' },
  impactAsync: jest.fn(), notificationAsync: jest.fn(), selectionAsync: jest.fn(),
}));
const originalPlatform = Platform.OS;
beforeEach(() => {
  jest.useFakeTimers();
  Platform.OS = 'ios';
  setHapticFeedbackEnabled(true);
  Haptics.impactAsync.mockResolvedValue(undefined);
  Haptics.notificationAsync.mockResolvedValue(undefined);
});
afterEach(() => {
  Platform.OS = originalPlatform;
  setHapticFeedbackEnabled(true);
  jest.clearAllTimers();
  jest.useRealTimers();
});

it('swallows a hardware rejection instead of interrupting the game', async () => {
  Haptics.impactAsync.mockRejectedValueOnce(new Error('not available'));
  await expect(runHapticPattern('objectionSustained')).resolves.toBeUndefined();
  expect(Haptics.notificationAsync).not.toHaveBeenCalled();
});

it('stops remaining pulses when the player switches feedback off', async () => {
  const pattern = runHapticPattern('objectionSustained');
  await jest.advanceTimersByTimeAsync(1);
  setHapticFeedbackEnabled(false);
  await jest.advanceTimersByTimeAsync(100);
  await pattern;
  expect(Haptics.impactAsync).toHaveBeenCalledTimes(1);
  expect(Haptics.notificationAsync).not.toHaveBeenCalled();
});

it('does not invoke native hardware on a browser', async () => {
  Platform.OS = 'web';
  await runHapticPattern('verdictSuccess');
  expect(Haptics.impactAsync).not.toHaveBeenCalled();
  expect(Haptics.notificationAsync).not.toHaveBeenCalled();
});
