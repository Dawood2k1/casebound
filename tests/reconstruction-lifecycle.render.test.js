/**
 * QA1: interruption and input races at the live reconstruction boundary. Build
 * the case through the real UI first, then challenge timer/input ordering.
 */
import { resetBoundaries } from './helpers/nativeBoundaries';
import { act, fireEvent } from '@testing-library/react-native';
import { journeys } from './helpers/journeyFixtures';
import { advanceRun, openJourney } from './helpers/gameplayDriver';

// These lifecycle checks include the complete investigation and trial setup.
jest.setTimeout(20000);

beforeEach(() => { resetBoundaries(); jest.useFakeTimers(); });
afterEach(() => { jest.useRealTimers(); });

async function preparedGame(fixture) {
  const game = await openJourney(fixture);
  await game.investigate();
  await game.board();
  await game.court();
  for (let index = 0; index < fixture.events.length; index += 1) await game.place(fixture.events[index], index);
  return game;
}

it('locks editing during playback so timer completion cannot overwrite a newer placement', async () => {
  const game = await preparedGame(journeys[0]);
  const reconstruction = game.definition.reasoning.reconstruction;
  const before = game.progress();
  await game.press(reconstruction.simulation.runLabel);
  const token = game.view.getAllByRole('button', { name: /^Select action: / })[0];
  await fireEvent.press(token);
  expect(token).toBeDisabled();
  expect(game.view.queryAllByRole('button', { name: /^Place selected action at / })).toHaveLength(0);
  expect(game.progress()).toEqual(before);
  await advanceRun();
  expect(game.progress().reasoningReconstructionSequenceComplete).toBe(true);
  expect(game.progress().reasoningReconstructionPlacementBySlotId).toEqual(before.reasoningReconstructionPlacementBySlotId);
});

it('clears playback on unmount, restores placements and confirms exactly once after a repeated run tap', async () => {
  const game = await preparedGame(journeys[2]);
  const simulation = game.definition.reasoning.reconstruction.simulation;
  await game.press(simulation.runLabel);
  await act(async () => jest.advanceTimersByTimeAsync(430));
  await game.remount();
  await advanceRun();
  expect(game.progress().reasoningReconstructionSequenceComplete).toBe(false);
  expect(game.view.getByRole('button', { name: simulation.runLabel })).toBeEnabled();
  await game.press(simulation.runLabel);
  await fireEvent.press(game.view.getByRole('button', { name: simulation.runningLabel }));
  await advanceRun();
  expect(game.progress().decisionHistory.filter((entry) => entry.actionId.startsWith('reconstruction-sequence:'))).toHaveLength(1);
  // Mara's control needs two distinct findings: the first is not a full lock.
  await game.attach(3, [journeys[2].proofs[3][0]]);
  expect(game.view.getByRole('button', { name: /^CONTROL\. 1\/2 PROOF$/ })).toBeTruthy();
  const second = game.definition.reasoning.observations.find((item) => item.id === journeys[2].proofs[3][1]);
  await game.press(`Attach clue: ${second.statement}`);
  expect(game.view.getByRole('button', { name: 'CONTROL. PROOF LOCKED' })).toBeTruthy();
  await game.remount();
  expect(game.view.getByRole('button', { name: 'CONTROL. PROOF LOCKED' })).toBeTruthy();
});

it('locks proof editing during the final run and submits just one theory', async () => {
  const game = await openJourney(journeys[1]);
  await game.investigate();
  await game.board();
  await game.court();
  await game.build();
  await game.attach(2);
  const simulation = game.definition.reasoning.reconstruction.simulation;
  await game.press(simulation.runProofLabel);
  const proof = game.view.getAllByRole('button', { name: /^Detach deduction: / })[0];
  await fireEvent.press(proof);
  expect(proof).toBeDisabled();
  await fireEvent.press(game.view.getByRole('button', { name: simulation.runningLabel }));
  await advanceRun();
  expect(game.progress().decisionHistory.filter((entry) => entry.actionId.startsWith('reconstruction-submit:'))).toHaveLength(1);
  expect(game.progress().outcomeId).toBe('clerk-mistrial');
});
