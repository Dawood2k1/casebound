/**
 * QA1: all five released scenario packages through the actual player and local
 * session. These are component integration tests, not physical-iPhone E2E tests.
 */
import { resetBoundaries } from './helpers/nativeBoundaries';
import { journeys } from './helpers/journeyFixtures';
import { openJourney } from './helpers/gameplayDriver';
import { fireEvent } from '@testing-library/react-native';

// A whole case includes hundreds of renders. Allow slower machines and Jest's
// open-handle instrumentation; in-game timers are still advanced explicitly.
jest.setTimeout(20000);

beforeEach(() => { resetBoundaries(); jest.useFakeTimers(); });
afterEach(() => { jest.useRealTimers(); });

describe.each(journeys)('$name', (fixture) => {
  it('investigates, forges conclusions, challenges both claims and proves the full theory', async () => {
    const game = await openJourney(fixture);
    expect(game.progress().scenarioPackageId).toBe(fixture.scenario);
    await game.investigate({ wrongFirst: true });
    await game.remount();
    await game.board({ wrongFirst: true });
    await game.remount();
    await game.court();
    await game.build({ wrongFirst: true });
    await game.remount();
    for (let index = 0; index < fixture.events.length; index += 1) await game.attach(index);
    await game.verdict(fixture.outcome);
    await game.remount();
    expect(new Set(game.progress().completedReasoningClaimIds)).toEqual(new Set(fixture.claims));
    expect(game.view.getAllByText(game.definition.outcomes.find((outcome) => outcome.id === fixture.outcome).title).length).toBeGreaterThan(0);
    await game.press('Replay same case code');
    expect(game.progress().seed).toBe(fixture.seed);
    expect(game.progress().currentNodeId).toBe(game.definition.startNodeId);
    expect(game.progress().createdConclusionIds).toEqual([]);
    expect(game.progress().submittedReasoningReconstructionId).toBeNull();
  });

  it('keeps hints optional and persisted, then awards a mistrial for an incomplete proof chain', async () => {
    const game = await openJourney(fixture);
    await game.investigate({ skipOptional: true });
    const before = game.progress();
    await game.press('Open optional counsel assistance');
    const available = game.definition.reasoning.hints.filter((hint) =>
      hint.nodeIds.includes(game.node().id) &&
      (!hint.scenarioPackageIds || hint.scenarioPackageIds.includes(fixture.scenario)),
    );
    expect(available.length).toBeGreaterThan(0);
    const hint = available[0];
    for (const level of hint.levels) {
      const button = game.view.getAllByRole('button', { name: /^Reveal next counsel lead for / })
        .find((entry) => entry.props.accessibilityLabel.startsWith(`Reveal next counsel lead for ${hint.title}. `));
      expect(button).toBeTruthy();
      await fireEvent.press(button);
      expect(game.view.getByText(level.text)).toBeTruthy();
    }
    expect(game.progress().revealedCounselHintLevelIds).toEqual(hint.levels.map((level) => level.id));
    expect(game.progress().counselAssistancePenalty).toBe(Math.max(...hint.levels.map((level) => level.rankPenalty)));
    expect(game.progress().evidenceStateById).toEqual(before.evidenceStateById);
    expect(game.progress().createdConclusionIds).toEqual([]);
    expect(game.progress().credibility).toBe(before.credibility);
    await game.remount();
    await game.board();
    await game.court();
    await game.build();
    for (const index of fixture.weakProofIndexes) await game.attach(index);
    await game.verdict(fixture.weakOutcome);
    if (fixture.caseId === 'last-encore') {
      expect(game.progress().evidenceStateById['encore-red-tool'].discovered).toBe(false);
      expect(game.progress().evidenceStateById['encore-booth-sight-line'].discovered).toBe(false);
    }
  });

  it('allows withdrawal without leaving a broken route or awarding an unearned acquittal', async () => {
    const game = await openJourney(fixture);
    await game.investigate();
    await game.board();
    await game.press('End questioning and let the judge decide');
    expect(game.node().type).toBe('verdict');
    expect(game.progress().outcomeId).toBe(fixture.caseId === 'first-objection' ? 'conviction' : 'encore-conviction');
    await game.press('Generate a different version');
    expect(game.progress().seed).not.toBe(fixture.seed);
    expect(game.progress().currentNodeId).toBe(game.definition.startNodeId);
    expect(game.progress().completedReasoningClaimIds).toEqual([]);
    await game.press('Leave courtroom case');
    expect(game.navigation.goBack).toHaveBeenCalledTimes(1);
  });
});
