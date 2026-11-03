/**
 * QA2 control contracts at narrow/wide dimensions. These inspect rendered
 * native props and target sizes, not pixel layout; browser screenshots provide
 * the separate geometry evidence. Larger fontScale is not a VoiceOver test.
 */
import { resetBoundaries, cloud } from './helpers/nativeBoundaries';
import React from 'react';
import * as RN from 'react-native';
import { fireEvent, render } from '@testing-library/react-native';
import { CourtroomShell } from '../src/courtroom/components/CourtroomUI';
import { CloudSyncStatusCard } from '../src/cloud/CloudSyncStatusCard';

beforeEach(() => { resetBoundaries(); });
afterEach(() => { jest.restoreAllMocks(); });

it.each([320, 375, 768, 1024])('retains labelled header targets of at least 44 points at %ipx', async (width) => {
  jest.spyOn(RN, 'useWindowDimensions').mockReturnValue({ width, height: 812, scale: 2, fontScale: 2 });
  const exit = jest.fn();
  const view = await render(<CourtroomShell title="Find the contradiction" eyebrow="Cross-examination" step={4} onExit={exit}><RN.Text>Evidence</RN.Text></CourtroomShell>);
  const sound = view.getByRole('switch', { name: 'Courtroom sound effects' });
  const leave = view.getByRole('button', { name: 'Leave courtroom case' });
  expect(RN.StyleSheet.flatten(sound.props.style).minHeight).toBeGreaterThanOrEqual(44);
  expect(RN.StyleSheet.flatten(leave.props.style).minHeight).toBeGreaterThanOrEqual(44);
  await fireEvent.press(leave);
  expect(exit).toHaveBeenCalledTimes(1);
});

it('keeps offline backup status separate from local play and exposes a working retry', async () => {
  cloud.configured = true;
  cloud.status = 'queued';
  cloud.pendingCount = 2;
  cloud.retry = jest.fn();
  const view = await render(<CloudSyncStatusCard />);
  expect(view.getByText('2 updates safe on this device.')).toBeTruthy();
  await fireEvent.press(view.getByRole('button', { name: 'RETRY' }));
  expect(cloud.retry).toHaveBeenCalledTimes(1);
});
