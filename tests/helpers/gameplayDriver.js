/**
 * Touch-only driver for the real registered player. It never calls an engine
 * mutation or injects progress to skip a screen. Saved JSON is observed only;
 * remounting exercises the production restore hook, just like reopening a case.
 */
import React from 'react';
import { act, fireEvent, render } from '@testing-library/react-native';
import { CourtroomCaseScreen } from '../../src/courtroom/CourtroomCaseScreen';
import { getCaseRegistration } from '../../src/courtroom/cases/caseRegistry';
import { storage } from './nativeBoundaries';
import { evidenceAnswers } from './journeyFixtures';

const escapePattern = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

export const advanceRun = () => act(async () => {
  await jest.advanceTimersByTimeAsync(2500);
});

export async function openJourney(fixture, { resume = false } = {}) {
  const registration = getCaseRegistration(fixture.caseId);
  const definition = registration.definition;
  const navigation = { canGoBack: () => true, goBack: jest.fn(), replace: jest.fn() };
  const props = (restore) => ({
    navigation,
    route: { params: {
      caseId: fixture.caseId, openedFromCaseLibrary: true,
      ...(restore ? {} : { seed: fixture.seed }),
    } },
  });
  let view = await render(<CourtroomCaseScreen {...props(resume)} />);
  const progress = () => JSON.parse(storage.get(registration.storageKey));
  const node = () => definition.nodes.find((entry) => entry.id === progress().currentNodeId);
  const press = async (name) => {
    const button = view.getByRole('button', { name });
    expect(button).toBeEnabled();
    await fireEvent.press(button);
  };
  const item = (id) => [...definition.reasoning.observations, ...definition.reasoning.conclusions]
    .find((entry) => entry.id === id);
  const event = (id) => definition.reasoning.reconstruction.eventCards.find((entry) => entry.id === id);
  const slot = (index) => definition.reasoning.reconstruction.slots[index];
  const simulation = definition.reasoning.reconstruction.simulation;

  async function inspect(evidenceId, { wrongFirst = false } = {}) {
    const object = node().objects.find((entry) => entry.effects.some((effect) =>
      effect.type === 'discoverEvidence' && effect.evidenceId === evidenceId,
    ));
    await press(`Inspect ${object.label}`);
    // The shared examination must not announce Case 1's archive in theatre cases.
    expect(view.getByRole('button', { name: 'Return to scene' })).toBeEnabled();
    const evidence = definition.reasoning.evidenceItems.find((entry) => entry.evidenceId === evidenceId);
    const answers = evidenceAnswers[evidenceId];
    if (wrongFirst && evidence.interactionRendererId === 'linkFacts') {
      const wrong = evidence.facts.filter((fact) => !answers.includes(fact.id)).slice(0, answers.length);
      expect(wrong).toHaveLength(answers.length);
      for (const fact of wrong) await press(`Connect fact: ${fact.label}, ${fact.value}`);
      expect(view.getByText(evidence.interaction.incorrectText)).toBeTruthy();
      expect(progress().evidenceStateById[evidenceId].discovered).toBe(false);
    }
    for (const answer of answers) {
      if (evidence.interactionRendererId === 'rotateMatch') {
        await press(evidence.interaction[`${answer}Label`]);
      } else if (evidence.interactionRendererId === 'documentTarget') {
        const line = evidence.interaction.lines.find((entry) => entry.id === answer);
        await press(`Inspect document line: ${line.text}`);
      } else {
        const fact = evidence.facts.find((entry) => entry.id === answer);
        const prefix = evidence.interactionRendererId === 'linkFacts' ? 'Connect fact' : 'Inspect timeline event';
        await press(`${prefix}: ${fact.label}, ${fact.value}`);
      }
    }
    if (evidence.interactionRendererId === 'rotateMatch') await press(evidence.interaction.checkLabel);
    expect(progress().evidenceStateById[evidenceId].discovered).toBe(true);
    expect(progress().completedEvidenceInteractionIds).toContain(evidence.interactionId);
  }

  async function investigate({ skipOptional = false, wrongFirst = false } = {}) {
    const briefing = definition.briefingPresentation.find((entry) => entry.nodeId === node().id);
    for (let i = 0; i < briefing.dialogue.length; i += 1) {
      await press(i === briefing.dialogue.length - 1 ? briefing.actionLabel :
        `${briefing.continueLabel} · ${i + 1}/${briefing.dialogue.length}`);
    }
    for (const evidenceId of fixture.evidence) {
      if (skipOptional && ['encore-incident-geometry', 'encore-red-tool', 'encore-booth-sight-line'].includes(evidenceId)) continue;
      if (!node().objects.some((entry) => entry.effects.some((effect) => effect.evidenceId === evidenceId))) {
        await sceneExit();
      }
      await inspect(evidenceId, { wrongFirst: wrongFirst && evidenceId === 'access-log' });
    }
    await sceneExit();
    if (node().type === 'evidencePuzzle') {
      const presentation = definition.puzzlePresentation.find((entry) => entry.nodeId === node().id);
      await press(presentation.checkLabel);
      expect(view.getByText(presentation.failureText)).toBeTruthy();
      expect(progress().completedPuzzleIds).toHaveLength(0);
      if (fixture.caseId === 'first-objection') {
        const frame = presentation.frames.find((entry) => entry.id === fixture.puzzleMoves[0]);
        await press(`Camera frame ${frame.time}`);
      } else {
        for (const [direction, count] of fixture.puzzleMoves) {
          for (let i = 0; i < count; i += 1) await press(presentation.controlLabels[direction]);
        }
      }
      await press(presentation.checkLabel);
      expect(view.getByText(presentation.successTitle)).toBeTruthy();
      await press('Take this discovery to court');
    }
    expect(node().type).toBe('resourceDecision');
  }

  async function sceneExit() {
    // Pick the authored branch for this fixture, not a test-side engine transition.
    const transition = node().transitions.find((entry) => !entry.availableWhen?.some((condition) =>
      condition.type === 'scenarioPackageIs' && condition.scenarioPackageId !== fixture.scenario,
    ));
    await press(transition.label);
  }

  async function connect(ids) {
    for (const id of ids) {
      await press(new RegExp(`^Select [^:]+: ${escapePattern(item(id).statement)}$`));
    }
    await press('TEST THIS LINK');
  }

  async function board({ wrongFirst = false } = {}) {
    expect(view.queryByRole('button', { name: definition.reasoning.board.courtActionLabel })).toBeNull();
    if (wrongFirst) {
      const wrong = fixture.caseId === 'first-objection'
        ? ['observation-badge-used-not-person', 'observation-report-unverified']
        : ['observation-encore-safety-tag', 'observation-encore-red-tool', 'observation-encore-incident-geometry'];
      await connect(wrong);
      expect(view.getByText(definition.reasoning.board.incorrectText)).toBeTruthy();
      expect(progress().createdConclusionIds).toEqual([]);
    }
    for (const [id, ...inputs] of fixture.conclusions) {
      await connect(inputs);
      expect(progress().createdConclusionIds).toContain(id);
      expect(view.getAllByText(item(id).statement).length).toBeGreaterThan(0);
    }
    expect(progress().createdConclusionIds).toEqual(fixture.conclusions.map(([id]) => id));
    await press(definition.reasoning.board.courtActionLabel);
    expect(node().type).toBe('testimony');
  }

  async function court() {
    for (const id of fixture.claims) {
      const claim = definition.reasoning.claims.find((entry) => entry.id === id);
      expect(view.getByText(`“${claim.breakpoint.openingLine}”`)).toBeTruthy();
      await press(/^Tap the contradiction between /);
      await press(/^Object using /);
      expect(progress().completedReasoningClaimIds).toContain(id);
      expect(view.getByText(claim.breakpoint.impactTitle)).toBeTruthy();
      await press(claim.breakpoint.nextLabel);
    }
    expect(node().type).toBe('argument');
  }

  async function place(eventId, index) {
    await press(`Select action: ${event(eventId).label}`);
    await press(`Place selected action at ${slot(index).simulationLabel}`);
  }

  async function build({ wrongFirst = false } = {}) {
    expect(view.getByRole('button', { name: simulation.runLabel })).toBeDisabled();
    for (let i = 0; i < fixture.events.length; i += 1) {
      await place(fixture.events[wrongFirst ? (i + 1) % fixture.events.length : i], i);
    }
    if (wrongFirst) {
      await press(simulation.runLabel);
      await advanceRun();
      expect(view.getByText(simulation.failureTitle)).toBeTruthy();
      expect(progress().reasoningReconstructionSequenceComplete).toBe(false);
      for (let i = 0; i < fixture.events.length; i += 1) await place(fixture.events[i], i);
    }
    await press(simulation.runLabel);
    await advanceRun();
    expect(progress().reasoningReconstructionSequenceComplete).toBe(true);
    expect(view.getByRole('button', { name: simulation.runProofLabel })).toBeDisabled();
  }

  async function attach(index, itemIds = fixture.proofs[index]) {
    await press(new RegExp(`^${slot(index).simulationLabel}\\. `));
    for (const id of itemIds) {
      await press(`Attach ${id.startsWith('conclusion-') ? 'deduction' : 'clue'}: ${item(id).statement}`);
    }
    expect(progress().reasoningReconstructionEvidenceItemIdsByEventCardId[fixture.events[index]]).toEqual(itemIds);
  }

  async function verdict(expectedOutcome) {
    await press(simulation.runProofLabel);
    await advanceRun();
    expect(progress().submittedReasoningReconstructionId).toBe(definition.reasoning.reconstruction.id);
    await press(definition.reasoning.reconstruction.presentation.verdictActionLabel);
    expect(node().type).toBe('verdict');
    expect(progress().outcomeId).toBe(expectedOutcome);
    expect(progress().completedAt).toEqual(expect.any(String));
    expect(view.getAllByText(definition.outcomes.find((entry) => entry.id === expectedOutcome).title).length).toBeGreaterThan(0);
    // Theatre rank awards can exceed 100. Never present points as a percentage.
    expect(view.getByText(/^\d+ pts$/)).toBeTruthy();
    expect(view.queryByText(/^\d+\/100$/)).toBeNull();
  }

  return {
    fixture, definition, registration, navigation, get view() { return view; },
    progress, node, press, inspect, investigate, board, court, place, build, attach, verdict,
    async remount() {
      const before = progress();
      await view.unmount();
      view = await render(<CourtroomCaseScreen {...props(true)} />);
      expect(progress()).toEqual(before);
      return before;
    },
  };
}
