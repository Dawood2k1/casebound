/**
 * QA2 rendered cloud presentation: timeout, retry and stale-response isolation.
 * The transport hook is mocked; the real card owns its request lifecycle.
 */
import React from 'react';
import { act, fireEvent, render } from '@testing-library/react-native';
import { CloudVerdictStats } from '../src/cloud/CloudVerdictStats';
import { useCaseboundCloud } from '../src/cloud/CaseboundCloud';

jest.mock('../src/cloud/CaseboundCloud', () => ({ useCaseboundCloud: jest.fn() }));
const propsFor = (id) => ({
  caseDefinition: { id }, outcome: { id: 'won', category: 'acquittal' },
  progress: { seed: 1, completedAt: '2026-08-28T10:00:00Z' },
});
const stats = (caseId, total) => ({ caseId, total, percentages: { acquittal: 100, mistrial: 0, conviction: 0 } });
function deferred() {
  let resolve;
  const promise = new Promise((done) => { resolve = done; });
  return { promise, resolve };
}
let cloud;
beforeEach(() => {
  jest.useFakeTimers();
  cloud = { configured: true, recordVerdict: jest.fn().mockResolvedValue(true), getVerdictStatistics: jest.fn().mockResolvedValue(null) };
  useCaseboundCloud.mockReturnValue(cloud);
});
afterEach(() => { jest.clearAllTimers(); jest.useRealTimers(); });

it('renders nothing and performs no requests in an unconfigured release', async () => {
  cloud.configured = false;
  const view = await render(<CloudVerdictStats {...propsFor('one')} />);
  expect(view.toJSON()).toBeNull();
  expect(cloud.recordVerdict).not.toHaveBeenCalled();
});

it('bounds a stalled request, exposes retry and ignores its late result', async () => {
  const stalled = deferred();
  cloud.getVerdictStatistics.mockReturnValueOnce(stalled.promise).mockResolvedValueOnce(stats('one', 3));
  const view = await render(<CloudVerdictStats {...propsFor('one')} />);
  await act(async () => { await jest.advanceTimersByTimeAsync(4500); });
  await fireEvent.press(view.getByRole('button', { name: 'RETRY COMMUNITY RECORD' }));
  expect(view.getByText('3 verdicts recorded for this case')).toBeTruthy();
  await act(async () => { stalled.resolve(stats('one', 99)); });
  expect(view.queryByText('99 verdicts recorded for this case')).toBeNull();
});

it('announces the busy state and prevents parallel retry taps', async () => {
  const pending = deferred();
  cloud.getVerdictStatistics.mockReturnValue(pending.promise);
  const view = await render(<CloudVerdictStats {...propsFor('one')} />);
  const button = view.getByRole('button', { name: 'CHECKING COMMUNITY RECORD' });
  await fireEvent.press(button);
  const callsWhilePending = cloud.recordVerdict.mock.calls.length;
  const disabled = button.props.accessibilityState?.disabled;
  await act(async () => { pending.resolve(null); });
  expect(disabled).toBe(true);
  expect(callsWhilePending).toBe(1);
});

it('clears old case totals while the next case is loading', async () => {
  const next = deferred();
  cloud.getVerdictStatistics.mockResolvedValueOnce(stats('one', 7)).mockReturnValueOnce(next.promise);
  const view = await render(<CloudVerdictStats {...propsFor('one')} />);
  await view.rerender(<CloudVerdictStats {...propsFor('two')} />);
  const oldVisible = Boolean(view.queryByText('7 verdicts recorded for this case'));
  await act(async () => { next.resolve(stats('two', 2)); });
  expect(oldVisible).toBe(false);
  expect(view.getByText('2 verdicts recorded for this case')).toBeTruthy();
});

it('ignores an older manual retry after the card moves to another case', async () => {
  const oldRetry = deferred();
  cloud.getVerdictStatistics.mockResolvedValueOnce(null).mockReturnValueOnce(oldRetry.promise).mockResolvedValueOnce(stats('two', 2));
  const view = await render(<CloudVerdictStats {...propsFor('one')} />);
  await fireEvent.press(view.getByRole('button', { name: 'RETRY COMMUNITY RECORD' }));
  await view.rerender(<CloudVerdictStats {...propsFor('two')} />);
  await act(async () => { oldRetry.resolve(stats('one', 99)); });
  expect(view.queryByText('99 verdicts recorded for this case')).toBeNull();
  expect(view.getByText('2 verdicts recorded for this case')).toBeTruthy();
});
