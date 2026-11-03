/**
 * Small component-level regressions for hints, evidence controls, testimony,
 * proof indicators and playback. Full registered-case journeys and lifecycle
 * faults live in the companion QA1 suites; these tests isolate control wiring.
 */
import React from 'react';
import {
  act,
  fireEvent,
  render,
} from '@testing-library/react-native';
import { BreakpointTrial } from '../src/courtroom/components/BreakpointTrial';
import {
  CounselAssistance,
  CounselAssistanceProvider,
} from '../src/courtroom/components/CounselAssistance';
import { ReasoningEvidenceInteraction } from '../src/courtroom/components/ReasoningEvidenceInteraction';
import { ReasoningReconstruction } from '../src/courtroom/components/ReasoningReconstruction';

jest.mock('../src/courtroom/components/CourtroomFeedback', () => {
  const MockReact = require('react');
  const { View: MockView } = require('react-native');
  return {
    MotionReveal: ({ children, ...props }) =>
      MockReact.createElement(MockView, props, children),
    hapticImpact: jest.fn(),
    useCourtroomFeedback: () => ({ motionEnabled: false }),
  };
});

jest.mock('../src/courtroom/components/CourtroomSfx', () => ({
  useCourtroomSfx: () => ({ play: jest.fn() }),
}));

describe('CounselAssistance', () => {
  const definition = {
    reasoning: {
      hints: [
        {
          id: 'test-counsel-hints',
          title: 'Test the record',
          nodeIds: ['test-node'],
          targetType: 'observation',
          targetId: 'test-observation',
          levels: [
            { id: 'test-hint-free', text: 'Review the time.', rankPenalty: 0 },
            { id: 'test-hint-paid', text: 'Compare both times.', rankPenalty: 3 },
          ],
        },
      ],
    },
  };

  function Harness() {
    const [progress, setProgress] = React.useState({
      currentNodeId: 'test-node',
      scenarioPackageId: 'test-scenario',
      createdObservationIds: [],
      createdConclusionIds: [],
      completedReasoningClaimIds: [],
      submittedReasoningReconstructionId: null,
      revealedCounselHintLevelIds: [],
      counselAssistancePenalty: 0,
      decisionHistory: [],
    });
    return (
      <CounselAssistanceProvider
        caseDefinition={definition}
        nodeId="test-node"
        progress={progress}
        setProgress={setProgress}
      >
        <CounselAssistance />
      </CounselAssistanceProvider>
    );
  }

  it('reveals progressive leads with their rank cost visible before use', async () => {
    const view = await render(<Harness />);

    await fireEvent.press(
      view.getByRole('button', { name: 'Open optional counsel assistance' }),
    );
    expect(view.getByText('FREE NUDGE')).toBeTruthy();

    await fireEvent.press(
      view.getByRole('button', {
        name: /Reveal next counsel lead for Test the record\. FREE NUDGE/,
      }),
    );
    expect(view.getByText('Review the time.')).toBeTruthy();
    expect(view.getByText('UP TO -3 RANK')).toBeTruthy();

    await fireEvent.press(
      view.getByRole('button', {
        name: /Reveal next counsel lead for Test the record\. UP TO -3 RANK/,
      }),
    );
    expect(view.getByText('Compare both times.')).toBeTruthy();
    expect(view.getByText('3 rank points used')).toBeTruthy();
  });
});

describe('Mobile-safe evidence interactions', () => {
  it('forms a two-fact evidence link using taps only', async () => {
    const onComplete = jest.fn();
    const view = await render(
      <ReasoningEvidenceInteraction
        evidenceItem={{
          interactionId: 'test-link',
          interactionRendererId: 'linkFacts',
          facts: [
            { id: 'fact-time', label: 'TIME', value: '20:47' },
            { id: 'fact-command', label: 'COMMAND', value: 'LX-3' },
            { id: 'fact-weather', label: 'WEATHER', value: 'DRY' },
          ],
          interaction: {
            eyebrow: 'TRACE THE RECORD',
            title: 'Connect the live command',
            instruction: 'Tap the two fields that describe one event.',
            prompt: 'Which details belong together?',
            successFactIds: ['fact-time', 'fact-command'],
            incorrectText: 'Those fields do not describe the same event.',
          },
        }}
        onComplete={onComplete}
      />,
    );

    await fireEvent.press(
      view.getByRole('button', { name: /Connect fact: TIME, 20:47/ }),
    );
    expect(view.getByText('EVIDENCE LINK · 1 / 2')).toBeTruthy();
    await fireEvent.press(
      view.getByRole('button', { name: /Connect fact: COMMAND, LX-3/ }),
    );
    expect(onComplete).toHaveBeenCalledTimes(1);
  });

  it('solves the seal orientation with explicit step controls', async () => {
    const onComplete = jest.fn();
    const view = await render(
      <ReasoningEvidenceInteraction
        evidenceItem={{
          interactionId: 'test-rotation',
          interactionRendererId: 'rotateMatch',
          facts: [],
          interaction: {
            eyebrow: 'ORIENTATION TEST',
            title: 'Turn the recovered seal',
            instruction: 'Use the turn controls to align the tear.',
            prompt: 'Match the original edge.',
            initialRotation: 90,
            targetRotation: 180,
            stepDegrees: 90,
            canvasAccessibilityLabel: 'Rotatable seal comparison',
            referenceLabel: 'ORIGINAL',
            tapLabel: 'Turn seal right',
            symbol: '§',
            leftLabel: 'Turn left',
            rightLabel: 'Turn right',
            checkLabel: 'Check orientation',
            incorrectText: 'The torn edges still do not align.',
          },
        }}
        onComplete={onComplete}
      />,
    );

    await fireEvent.press(
      view.getByRole('button', { name: 'Turn right' }),
    );
    expect(view.getByText('180°')).toBeTruthy();
    await fireEvent.press(
      view.getByRole('button', { name: 'Check orientation' }),
    );
    expect(onComplete).toHaveBeenCalledTimes(1);
  });
});

const breakpoint = {
  phaseLabel: 'CULPRIT COUNTERATTACK',
  openingLine: 'The live rail still matched my signed manifest.',
  exhibit: {
    title: 'POSITION 6 AUDIT',
    left: { label: 'SIGNED MANIFEST', value: '8 KG REQUIRED' },
    right: { label: 'LOCKED RAIL', value: 'POSITION EMPTY' },
    target: { icon: 'P6', label: 'WEIGHT MISSING' },
    caption: 'Tap the manifest mismatch.',
  },
};

const conclusion = {
  id: 'conclusion-weight-gap',
  kind: 'conclusion',
  statement: 'The signed plan and locked rail cannot both be correct.',
  token: {
    icon: 'P6',
    label: 'POSITION 6 CONTRADICTION',
    detail: 'Eight kilograms are missing.',
  },
};

describe('BreakpointTrial', () => {
  it('locks the mismatch and exposes one proof-backed objection action', async () => {
    const onArmBreakpoint = jest.fn();
    const onPresentItem = jest.fn();
    const onWithdraw = jest.fn();
    const view = await render(
      <BreakpointTrial
        breakpoint={breakpoint}
        claim={{
          id: 'claim-weight-gap',
          acceptedArguments: [
            {
              itemIds: [conclusion.id],
              strength: 'strong',
            },
          ],
        }}
        completeCount={1}
        totalCount={2}
        confidence={60}
        items={[conclusion]}
        witness={{ name: 'Adrian Cross', role: 'Technical director' }}
        witnessPortraitSource={1}
        onArmBreakpoint={onArmBreakpoint}
        onPresentItem={onPresentItem}
        onWithdraw={onWithdraw}
      />,
    );

    await fireEvent.press(
      view.getByRole('button', { name: /Tap the contradiction/ }),
    );

    expect(onArmBreakpoint).toHaveBeenCalledTimes(1);
    expect(view.getByText('CONTRADICTION LOCKED')).toBeTruthy();
    expect(view.getByText('POSITION 6 CONTRADICTION')).toBeTruthy();

    await fireEvent.press(
      view.getByRole('button', {
        name: /Object using POSITION 6 CONTRADICTION/,
      }),
    );
    expect(onPresentItem).toHaveBeenCalledWith(conclusion.id);
  });
});

const reconstructionPresentation = {
  rendererId: 'buildTimeline',
  explanationTitle: 'Build the defence',
  explanation: 'Order each claim and attach the proof it requires.',
  sequenceKicker: 'STEP 1',
  sequenceTitle: 'Order the theory',
  sequenceProgressLabel: 'POSITIONS FILLED',
  selectedEventLabel: 'CLAIM IN HAND',
  eventCardsLabel: 'CLAIM CARDS',
  checkSequenceLabel: 'Check sequence',
  sequenceCompleteTitle: 'Sequence complete',
  sequenceIncompleteTitle: 'Sequence incomplete',
  evidenceKicker: 'STEP 2',
  evidenceTitle: 'Prove each claim',
  focusedEventLabel: 'FOCUSED CLAIM',
  chooseEventTitle: 'Choose a claim',
  chooseEventText: 'Tap a claim before attaching proof.',
  proofCardsLabel: 'AVAILABLE FINDINGS',
  minimumProofText: 'Attach at least one finding.',
  submitLabel: 'File theory',
};

const reconstructionBaseProps = {
  presentation: reconstructionPresentation,
  slots: [{ id: 'slot-who', label: 'WHO' }],
  eventCards: [{ id: 'event-controller', label: 'The culprit controlled LX-3.' }],
  items: [
    { id: 'finding-command', kind: 'observation', statement: 'The command ran.' },
    { id: 'finding-handwriting', kind: 'conclusion', statement: 'The handwriting identifies its author.' },
  ],
  placementBySlotId: { 'slot-who': 'event-controller' },
  selectedEventCardId: null,
  focusedEventCardId: 'event-controller',
  sequenceComplete: true,
  sequenceFeedback: null,
  submitted: false,
  onSelectEvent: jest.fn(),
  onPlaceEvent: jest.fn(),
  onCheckSequence: jest.fn(),
  onFocusEvent: jest.fn(),
  onToggleProof: jest.fn(),
  onSubmit: jest.fn(),
  onHearVerdict: jest.fn(),
};

function summary(attachedCount, satisfiedEvidenceLinkIds = []) {
  return {
    attachedCount,
    correctEventCount: 1,
    eventTotal: 1,
    evidenceLinkTotal: 1,
    evidenceLinks: [
      {
        id: 'link-controller',
        eventCardId: 'event-controller',
        itemIds: ['finding-command', 'finding-handwriting'],
      },
    ],
    satisfiedEvidenceLinkCount: satisfiedEvidenceLinkIds.length,
    satisfiedEvidenceLinkIds,
  };
}

describe('ReasoningReconstruction multi-proof clarity', () => {
  it('distinguishes missing, partial and complete two-finding links', async () => {
    const view = await render(
      <ReasoningReconstruction
        {...reconstructionBaseProps}
        attachedItemIdsByEventCardId={{ 'event-controller': [] }}
        summary={summary(0)}
      />,
    );

    expect(view.getByText('NEEDS 2 FINDINGS')).toBeTruthy();
    expect(
      view.getByText(/Attach all 2 findings\. One finding alone/),
    ).toBeTruthy();

    await view.rerender(
      <ReasoningReconstruction
        {...reconstructionBaseProps}
        attachedItemIdsByEventCardId={{
          'event-controller': ['finding-command'],
        }}
        summary={summary(1)}
      />,
    );
    expect(view.getByText('1/2 FINDINGS')).toBeTruthy();
    expect(view.getByText(/incomplete links may cause a mistrial/)).toBeTruthy();

    await view.rerender(
      <ReasoningReconstruction
        {...reconstructionBaseProps}
        attachedItemIdsByEventCardId={{
          'event-controller': ['finding-command', 'finding-handwriting'],
        }}
        summary={summary(2, ['link-controller'])}
      />,
    );
    expect(view.getByText('LINK COMPLETE')).toBeTruthy();
    expect(
      view.getByText('Every claim has the complete proof combination.'),
    ).toBeTruthy();
  });
});

describe('LiveReconstruction scene simulation', () => {
  it('runs a tap-built scene and exposes a visible broken link', async () => {
    jest.useFakeTimers();
    const onCheckSequence = jest.fn(() => ({ complete: false }));
    const presentation = {
      ...reconstructionPresentation,
      rendererId: 'liveSimulation',
      simulation: {
        sceneAssetId: 'test-scene',
        sceneAccessibilityLabel: 'Test reconstruction scene',
        boardTitle: 'Build the test scene',
        boardInstruction: 'Place both actions and run the scene.',
        piecesLabel: 'TEST ACTIONS',
        runLabel: 'Run the scene',
        runningLabel: 'SCENE RUNNING…',
        readyLabel: 'SCENE READY',
        successTitle: 'The chain holds',
        failureTitle: 'The scene breaks',
        proofTitle: 'Prove the test scene',
        proofInstruction: 'Attach proof.',
        proofReadoutLabel: 'PROOF STATUS',
        chooseProofTargetText: 'Choose an action.',
        proofPiecesLabel: 'TEST PROOF',
        runProofLabel: 'Run proven scene',
      },
    };
    const eventCards = [
      {
        id: 'event-wrong',
        label: 'The second action happened first.',
        simulationLabel: 'SECOND ACTION',
        correctSlotId: 'slot-second',
      },
      {
        id: 'event-first',
        label: 'The first action happened first.',
        simulationLabel: 'FIRST ACTION',
        correctSlotId: 'slot-first',
      },
    ];
    const view = await render(
      <ReasoningReconstruction
        {...reconstructionBaseProps}
        presentation={presentation}
        caseAssets={{ 'test-scene': 1 }}
        scenarioPackageId="test-scenario"
        slots={[
          { id: 'slot-first', label: 'FIRST', simulationLabel: 'FIRST' },
          { id: 'slot-second', label: 'SECOND', simulationLabel: 'SECOND' },
        ]}
        eventCards={eventCards}
        placementBySlotId={{
          'slot-first': 'event-wrong',
          'slot-second': 'event-first',
        }}
        attachedItemIdsByEventCardId={{}}
        selectedEventCardId={null}
        focusedEventCardId={null}
        sequenceComplete={false}
        summary={{
          ...summary(0),
          correctEventCardIds: [],
          eventCards,
          eventTotal: 2,
          evidenceLinkTotal: 0,
          evidenceLinks: [],
          satisfiedEvidenceLinkIds: [],
        }}
        onCheckSequence={onCheckSequence}
      />,
    );

    await fireEvent.press(
      view.getByRole('button', { name: 'Run the scene' }),
    );
    expect(view.getAllByText('SCENE RUNNING…').length).toBeGreaterThan(0);

    await act(async () => {
      jest.advanceTimersByTime(900);
    });
    expect(onCheckSequence).toHaveBeenCalledTimes(1);
    jest.useRealTimers();
  });
});
