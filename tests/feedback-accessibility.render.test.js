/**
 * QA2 native-boundary accessibility tests. Real feedback state and controls,
 * mocked hardware calls: this verifies behaviour, not the feel of an iPhone.
 */
import React from 'react';
import { act, fireEvent, render } from '@testing-library/react-native';
import { AccessibilityInfo, Text } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  CourtroomFeedbackProvider, FeedbackToggle, MotionReveal, useCourtroomFeedback,
} from '../src/courtroom/components/CourtroomFeedback';
import { PrimaryButton } from '../src/components/PrimaryButton';
import { runHapticPattern, setHapticFeedbackEnabled } from '../src/courtroom/feedback/hapticDirector';

jest.mock('@react-native-async-storage/async-storage', () => ({
  __esModule: true, default: { getItem: jest.fn(), setItem: jest.fn() },
}));
jest.mock('../src/courtroom/feedback/hapticDirector', () => ({
  hapticSelection: jest.fn(), runHapticPattern: jest.fn(), setHapticFeedbackEnabled: jest.fn(),
}));

let feedback;
let reducedMotionChanged;
let removeSubscription;
function Probe() {
  feedback = useCourtroomFeedback();
  return <><FeedbackToggle /><MotionReveal><Text>Playable content</Text></MotionReveal></>;
}
const mount = () => render(<CourtroomFeedbackProvider><Probe /></CourtroomFeedbackProvider>);

beforeEach(() => {
  jest.useFakeTimers();
  AsyncStorage.getItem.mockResolvedValue(null);
  AsyncStorage.setItem.mockResolvedValue(undefined);
  jest.spyOn(AccessibilityInfo, 'isReduceMotionEnabled').mockResolvedValue(true);
  removeSubscription = jest.fn();
  jest.spyOn(AccessibilityInfo, 'addEventListener').mockImplementation((name, handler) => {
    reducedMotionChanged = handler;
    return { remove: removeSubscription };
  });
});
afterEach(() => { jest.clearAllTimers(); jest.useRealTimers(); jest.restoreAllMocks(); });

it('honours system reduced motion while retaining content and optional haptics', async () => {
  const view = await mount();
  expect(feedback.motionEnabled).toBe(false);
  // Animated native-driver pixels are not implemented by the Jest host. Assert
  // the policy and retained content here; browser geometry is checked separately.
  expect(view.getByText('Playable content')).toBeTruthy();
  expect(view.getByRole('switch', { name: 'Motion and haptic feedback' }).props.accessibilityState.checked).toBe(true);
  await act(async () => { feedback.emit('evidenceSolved'); });
  expect(runHapticPattern).toHaveBeenCalledWith('evidenceSolved');
  expect(view.queryByText('EVIDENCE LOCKED')).toBeNull();
  await view.unmount();
  expect(removeSubscription).toHaveBeenCalled();
});

it('responds to a live reduced-motion change and keeps effects off after a user disables them', async () => {
  const view = await mount();
  await act(async () => { reducedMotionChanged(false); });
  expect(feedback.motionEnabled).toBe(true);
  await fireEvent.press(view.getByRole('switch', { name: 'Motion and haptic feedback' }));
  expect(feedback.effectsEnabled).toBe(false);
  expect(feedback.motionEnabled).toBe(false);
  expect(setHapticFeedbackEnabled).toHaveBeenLastCalledWith(false);
  expect(AsyncStorage.setItem).toHaveBeenLastCalledWith('@casebound/settings/feedback/v1', 'off');
  await act(async () => { reducedMotionChanged(true); reducedMotionChanged(false); feedback.emit('evidenceSolved'); });
  expect(runHapticPattern).not.toHaveBeenCalled();
});

it('restores the stored off preference and exposes the switch state', async () => {
  AsyncStorage.getItem.mockResolvedValueOnce('off');
  const view = await mount();
  expect(view.getByRole('switch', { name: 'Motion and haptic feedback' }).props.accessibilityState.checked).toBe(false);
  expect(feedback.motionEnabled).toBe(false);
});

it('keeps the control usable after preference storage fails', async () => {
  AsyncStorage.getItem.mockRejectedValueOnce(new Error('unavailable'));
  AsyncStorage.setItem.mockRejectedValueOnce(new Error('full'));
  const view = await mount();
  await fireEvent.press(view.getByRole('switch', { name: 'Motion and haptic feedback' }));
  expect(feedback.effectsEnabled).toBe(false);
  expect(view.getByText('Playable content')).toBeTruthy();
});

it('exposes disabled primary actions to assistive technology and blocks activation', async () => {
  const onPress = jest.fn();
  const view = await render(<PrimaryButton label="Continue to court" disabled onPress={onPress} />);
  const button = view.getByRole('button', { name: 'Continue to court' });
  expect(button).toBeDisabled();
  await fireEvent.press(button);
  expect(onPress).not.toHaveBeenCalled();
});
