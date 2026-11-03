/**
 * Module: src/courtroom/data/genericFixture.js
 *
 * Defines the hidden developer fixture used to prove the generic case contract.
 * It exercises shared phases without appearing in the player-facing case library.
 */
const fixtureScenario = {
  type: 'scenarioPackageIs',
  scenarioPackageId: 'fixture-clock-swap',
};

/**
 * Developer-only contract fixture.
 *
 * This deliberately small case uses every active player phase and only the
 * renderer kinds already registered by the shared player. It is not surfaced
 * in the case library and is not intended to be assessed as authored content.
 */
export const genericFixtureCase = {
  id: 'generic-contract-fixture',
  title: 'Generic Contract Fixture',
  subtitle: 'Development proof · The Clock Alibi',
  description:
    'A compact internal case used to prove that a second definition can reach a verdict without changing the shared runtime.',
  durationMinutes: 2,
  difficulty: 'Introductory',
  startNodeId: 'fixture-briefing',
  characters: [
    { id: 'fixture-client', name: 'Sam Bell', role: 'Client' },
    { id: 'fixture-judge', name: 'Judge Hart', role: 'Trial judge' },
    {
      id: 'fixture-inspector',
      name: 'Rae Cole',
      role: 'Records inspector',
      portraitAssetId: 'fixture-portrait-inspector',
    },
    {
      id: 'fixture-witness',
      name: 'Mira Stone',
      role: 'Office supervisor',
      portraitAssetId: 'fixture-portrait-witness',
    },
    { id: 'fixture-crown', name: 'Alex North', role: 'Opposing counsel' },
  ],
  locations: [
    {
      id: 'fixture-records-room',
      name: 'Records room',
      backgroundAssetId: 'fixture-scene-records',
    },
    {
      id: 'fixture-review-room',
      name: 'Document review room',
      backgroundAssetId: 'fixture-scene-review',
    },
  ],
  briefingPresentation: [
    {
      nodeId: 'fixture-briefing',
      eyebrow: 'Developer fixture · Contract proof',
      title: 'The Clock Alibi',
      actionLabel: 'Inspect the records room',
      continueLabel: 'Continue conversation',
      conversationPrompt: 'Tap continue to read the short test briefing.',
      backgroundAssetId: 'fixture-scene-records',
      caseLabel: 'THE PEOPLE v.',
      clientLabel: 'SAM BELL',
      dialogue: [
        {
          avatar: 'SB',
          speaker: 'SAM · YOUR CLIENT',
          text: 'The office clock says I signed the form at eight. I was already on the train.',
        },
        {
          avatar: 'YOU',
          speaker: 'YOU · DEFENCE COUNSEL',
          text: 'Then I will test the clock before I trust the form.',
        },
      ],
      storyBeats: [
        {
          title: 'One time stamp blames Sam',
          text: 'A handwritten log places your client in the room at 20:00.',
        },
        {
          title: 'The room clock may be wrong',
          text: 'A maintenance note records when the wall clock was changed.',
        },
      ],
      missionTitle: 'Fixture mission',
      missionText:
        'Inspect two locations, verify one clue, break one statement and finish the reconstruction.',
    },
  ],
  investigationPresentation: [
    {
      sceneNodeId: 'fixture-scene',
      eyebrow: 'Fixture investigation · Location 1 of 2',
      title: 'Inspect the records room',
      instructionTitle: 'Find the clock record',
      instructionText:
        'Inspect the visible maintenance slip and file what it proves before moving to the review room.',
      sceneAccessibilityLabel:
        'Records room containing a maintenance slip to inspect',
      inspections: [
        {
          sceneObjectId: 'fixture-maintenance-note',
          evidenceId: 'fixture-clock-note',
          hotspot: {
            left: '10%',
            top: '62%',
            width: '28%',
            height: '20%',
          },
          focus: { x: 0.24, y: 0.7, zoom: 2.1 },
          roomLabel: 'Records desk · maintenance slip',
          observe:
            'The note says the wall clock was moved twenty minutes forward before the disputed form was signed.',
          thought:
            'If the form copied that clock, its written time cannot prove when Sam was here.',
          artifact: {
            kind: 'report',
            stamp: 'FACILITIES TEST',
            title: 'CLOCK MAINTENANCE NOTE',
            fields: [
              { label: 'CLOCK DISPLAY', value: '20:00' },
              { label: 'ACTUAL TIME', value: '19:40' },
              { label: 'OFFSET', value: '+20 MINUTES' },
            ],
            note: '“Clock left forward for calibration.”',
          },
        },
      ],
    },
    {
      sceneNodeId: 'fixture-review-scene',
      eyebrow: 'Fixture investigation · Location 2 of 2',
      title: 'Inspect the review room',
      instructionTitle: 'Check the disputed form',
      instructionText:
        'Inspect the copied form and establish where its written time came from before testing the clock.',
      sceneAccessibilityLabel:
        'Document review room containing a copied form to inspect',
      inspections: [
        {
          sceneObjectId: 'fixture-form-copy',
          evidenceId: 'fixture-form-copy',
          hotspot: {
            left: '58%',
            top: '52%',
            width: '30%',
            height: '24%',
          },
          focus: { x: 0.72, y: 0.64, zoom: 2.15 },
          roomLabel: 'Review table · copied filing form',
          observe:
            'The form has a handwritten 20:00 entry, but no independent machine timestamp.',
          thought:
            'The form repeated whatever the room clock displayed. I need to test whether that clock told the truth.',
          artifact: {
            kind: 'report',
            stamp: 'FIXTURE COPY',
            title: 'DISPUTED FILING FORM',
            fields: [
              { label: 'WRITTEN TIME', value: '20:00' },
              { label: 'TIME SOURCE', value: 'ROOM CLOCK' },
              { label: 'SYSTEM STAMP', value: 'NONE' },
            ],
            note: '“Time copied from the wall display.”',
          },
        },
      ],
    },
  ],
  puzzlePresentation: [
    {
      nodeId: 'fixture-form-layer-puzzle',
      title: 'Compare the form and note',
      explanation:
        'The copied form and maintenance note describe the same wall clock. Align their reference areas to reveal whether the written time can be trusted.',
      checkLabel: 'Check the document alignment',
      failureText:
        'The two reference areas still describe different positions. Move the form layer onto the marked target.',
      successTitle: 'Both documents use the same clock',
      successText:
        'The form did not use an independent time source; it copied the clock described by the maintenance note.',
      instruction:
        'Use the four step controls until the amber form layer meets the teal target.',
      baseAssetId: 'fixture-layer-base',
      overlayAssetId: 'fixture-layer-form',
      resizeMode: 'cover',
      baseLabel: 'MAINTENANCE NOTE',
      overlayLabel: 'FORM COPY',
      canvasAccessibilityLabel:
        'Maintenance note beneath a movable copied-form layer',
      dragLabel: 'MOVABLE FORM LAYER',
      targetLabel: 'MATCH REFERENCE',
      controlHint:
        'Use the four equal step controls for precise movement.',
      controlLabels: {
        left: 'Move left',
        up: 'Move up',
        down: 'Move down',
        right: 'Move right',
      },
      initialOffset: { x: -50, y: 20 },
      targetOffset: { x: 10, y: 0 },
      bounds: { minX: -60, maxX: 60, minY: -50, maxY: 50 },
      stepSize: 10,
      snapTolerance: 7,
      overlayOpacity: 0.72,
      alignedLabel: 'DOCUMENT REFERENCES ALIGNED',
      unmatchedLabel: 'DOCUMENT REFERENCES APART',
    },
    {
      nodeId: 'fixture-clock-layer-puzzle',
      title: 'Place the clock on its calibration grid',
      explanation:
        'The clock photograph must line up with the maintenance calibration marks before its offset can be measured.',
      checkLabel: 'Check the calibration layer',
      failureText:
        'The calibration marks do not meet yet. Move the clock layer onto the marked grid.',
      successTitle: 'The clock offset is measurable',
      successText:
        'The aligned calibration marks show that the display ran twenty minutes ahead.',
      instruction:
        'Move the amber clock layer down onto the teal calibration target.',
      baseAssetId: 'fixture-layer-base',
      overlayAssetId: 'fixture-layer-clock',
      resizeMode: 'contain',
      baseLabel: 'CALIBRATION GRID',
      overlayLabel: 'CLOCK PHOTO',
      canvasAccessibilityLabel:
        'Calibration grid beneath a movable clock photograph',
      dragLabel: 'MOVABLE CLOCK LAYER',
      targetLabel: 'ALIGN MARKS',
      controlHint:
        'Use the step controls to move exactly ten units.',
      controlLabels: {
        left: 'Move left',
        up: 'Move up',
        down: 'Move down',
        right: 'Move right',
      },
      initialOffset: { x: 0, y: -50 },
      targetOffset: { x: 0, y: 10 },
      bounds: { minX: -50, maxX: 50, minY: -60, maxY: 60 },
      stepSize: 10,
      snapTolerance: 7,
      overlayOpacity: 0.68,
      alignedLabel: 'CALIBRATION MARKS ALIGNED',
      unmatchedLabel: 'CALIBRATION MARKS APART',
    },
    {
      nodeId: 'fixture-route-layer-puzzle',
      title: 'Match the corrected time to the route',
      explanation:
        'The train record and corrected office time must share one reference point before Sam’s journey can be tested.',
      checkLabel: 'Check the route alignment',
      failureText:
        'The route and corrected timestamp still use different reference points. Align both axes.',
      successTitle: 'Sam’s journey fits the corrected time',
      successText:
        'Once both axes align, the office form no longer conflicts with the train record.',
      instruction:
        'Move the amber route layer left and down until both reference axes meet.',
      baseAssetId: 'fixture-layer-base',
      overlayAssetId: 'fixture-layer-route',
      resizeMode: 'cover',
      baseLabel: 'CORRECTED TIME',
      overlayLabel: 'TRAIN ROUTE',
      canvasAccessibilityLabel:
        'Corrected timestamp beneath a movable train-route layer',
      dragLabel: 'MOVABLE ROUTE LAYER',
      targetLabel: 'MATCH BOTH AXES',
      controlHint:
        'This configuration requires movement on both axes; use each step control.',
      controlLabels: {
        left: 'Move left',
        up: 'Move up',
        down: 'Move down',
        right: 'Move right',
      },
      initialOffset: { x: 40, y: -40 },
      targetOffset: { x: -10, y: 10 },
      bounds: { minX: -60, maxX: 60, minY: -60, maxY: 60 },
      stepSize: 10,
      snapTolerance: 7,
      overlayOpacity: 0.74,
      alignedLabel: 'TIME AND ROUTE ALIGNED',
      unmatchedLabel: 'TIME AND ROUTE APART',
    },
    {
      nodeId: 'fixture-clock-puzzle',
      title: 'Correct the clock',
      explanation:
        'The wall clock was twenty minutes fast. Turn the dial back to its true position so the judge can see the difference.',
      checkLabel: 'Check the corrected time',
      failureText:
        'The dial still shows the recorded time. Turn it until the maintenance marks meet.',
      successTitle: 'The written time is unreliable',
      successText:
        'The clock reached the form time twenty minutes before the real world did.',
      instruction: 'Turn the marked dial until both calibration notches meet.',
      initialRotation: 180,
      targetRotation: 0,
      stepDegrees: 45,
      symbol: '⌚',
      tapLabel: 'TAP TO TURN 45°',
      leftLabel: '↶ Turn left',
      rightLabel: 'Turn right ↷',
      matchedLabel: 'MARKS ALIGNED',
      unmatchedLabel: 'MARKS APART',
    },
  ],
  evidence: [
    {
      id: 'fixture-clock-note',
      title: 'Clock maintenance note',
      summary: 'The records-room clock was twenty minutes fast.',
      imageAssetId: 'fixture-evidence-note',
      provenance: 'Recovered from the records-room desk.',
      tags: ['clock', 'time', 'document'],
      reliability: 'supported',
      admissibility: { status: 'admissible' },
    },
    {
      id: 'fixture-corrected-time',
      title: 'Corrected clock time',
      summary: 'The form marked 20:00 when the real time was 19:40.',
      imageAssetId: 'fixture-evidence-clock',
      provenance: 'Verified against the maintenance note.',
      tags: ['clock', 'time', 'contradiction'],
      reliability: 'verified',
      admissibility: { status: 'admissible' },
    },
    {
      id: 'fixture-form-copy',
      title: 'Copied filing form',
      summary: 'Its handwritten time came only from the records-room clock.',
      imageAssetId: 'fixture-evidence-form',
      provenance: 'Recovered from the document review room.',
      tags: ['form', 'time', 'document'],
      reliability: 'supported',
      admissibility: { status: 'admissible' },
    },
  ],
  reasoning: {
    schemaVersion: 1,
    board: {
      rendererId: 'connectItems',
      nodeIds: ['fixture-strategy'],
      eyebrow: 'Fixture theory board',
      title: 'Connect the clock record',
      instructionTitle: 'Create a conclusion',
      instructionText:
        'Select findings that prove one new claim, then test the connection.',
      progressLabel: 'REQUIRED CONCLUSIONS',
      progressHint: 'Build the complete clock chain.',
      readyLabel: 'The fixture chain is ready.',
      selectionTitle: 'CONNECTION LINE',
      emptySelectionText: 'Select findings to connect.',
      itemsTitle: 'AVAILABLE FINDINGS',
      conclusionsTitle: 'CREATED CONCLUSIONS',
      conclusionKicker: 'CONCLUSION CREATED',
      connectLabel: 'Test fixture connection',
      courtActionLabel: 'Carry fixture conclusions forward',
      incorrectTitle: 'Unsupported fixture link',
      incorrectText: 'These fixture items do not form a declared conclusion.',
      alreadyConnectedText: 'This fixture conclusion already exists.',
      selectionLimitText: 'Remove a fixture item before adding another.',
      completeTitle: 'Fixture theory complete',
      completeText: 'All required fixture conclusions were created.',
    },
    courtroom: {
      rendererId: 'buildArgument',
      nodeIds: [
        'fixture-inspector-testimony',
        'fixture-testimony',
      ],
      eyebrow: 'Fixture cross-examination',
      instructionTitle: 'Test the reasoning claim',
      instructionText:
        'Press the claim, select an earned finding and declare the logical relationship.',
      contextTitle: 'Fixture context',
      contextText: 'This statement is not a configured reasoning claim.',
      pressTitle: 'Fixture claim pressed',
      pressText: 'The qualified fixture claim is ready for an argument.',
      completedTitle: 'Fixture claim defeated',
      completedText: 'This fixture claim is already complete.',
      progressLabel: 'FIXTURE CLAIMS',
      progressHint: 'Complete the active fixture round.',
      progressCompleteText: 'The fixture round is complete.',
      builderLabel: 'BUILD FIXTURE ARGUMENT',
      claimLabel: 'PRESSED CLAIM',
      proofLabel: 'FIXTURE PROOF',
      proofPlaceholder: 'Choose one fixture finding.',
      relationshipPlaceholder: 'CHOOSE A RELATIONSHIP',
      itemsLabel: '1 · CHOOSE A FINDING',
      relationshipsLabel: '2 · CHOOSE THE LOGIC',
      presentLabel: 'Present fixture argument',
      selectionLimitText: 'Remove a finding before adding another.',
      pressRequiredTitle: 'Press the fixture claim',
      pressRequiredText: 'The fixture claim must be pressed first.',
      wrongRelationshipTitle: 'Wrong fixture relationship',
      wrongRelationshipText: 'The finding belongs here but the relationship does not.',
      wrongClaimTitle: 'Wrong fixture claim',
      wrongClaimText: 'That finding belongs against another fixture claim.',
      irrelevantTitle: 'Irrelevant fixture argument',
      irrelevantText: 'The selected fixture finding does not attack this claim.',
      repeatedIrrelevantText: 'The repeated fixture argument loses more confidence.',
      incompleteTitle: 'Incomplete fixture argument',
      strongTitle: 'Fixture argument accepted',
      continueLabel: 'Continue fixture testimony',
      finishLabel: 'Continue to fixture reconstruction',
      relationshipOptions: [
        {
          id: 'doesNotProve',
          label: 'DOES NOT PROVE',
          description: 'The source cannot establish the claim.',
        },
        {
          id: 'contradicts',
          label: 'CONTRADICTS',
          description: 'The finding makes the claim impossible.',
        },
        {
          id: 'happenedLater',
          label: 'HAPPENED LATER',
          description: 'The event occurred after the stated condition.',
        },
        {
          id: 'sourceUnreliable',
          label: 'SOURCE UNRELIABLE',
          description: 'The source cannot be trusted for this fact.',
        },
      ],
      rounds: [
        {
          nodeId: 'fixture-inspector-testimony',
          rules: [
            {
              id: 'fixture-inspector-reasoning-round',
              scenarioPackageIds: ['fixture-clock-swap'],
              requiredClaimIds: [
                'fixture-inspector-clock-reasoning-claim',
              ],
              successEffects: [
                {
                  type: 'exposeContradiction',
                  contradictionId: 'fixture-inspector-contradiction',
                },
                {
                  type: 'admitEvidence',
                  evidenceId: 'fixture-clock-note',
                },
              ],
              successNextNodeId: 'fixture-testimony',
            },
          ],
        },
        {
          nodeId: 'fixture-testimony',
          rules: [
            {
              id: 'fixture-witness-reasoning-round',
              scenarioPackageIds: ['fixture-clock-swap'],
              requiredClaimIds: [
                'fixture-office-time-reasoning-claim',
              ],
              successEffects: [
                {
                  type: 'exposeContradiction',
                  contradictionId: 'fixture-clock-contradiction',
                },
                {
                  type: 'admitEvidence',
                  evidenceId: 'fixture-corrected-time',
                },
              ],
              successNextNodeId: 'fixture-argument',
            },
          ],
        },
      ],
    },
    evidenceItems: [
      {
        evidenceId: 'fixture-clock-note',
        role: 'essential',
        interactionId: 'fixture-interpret-clock-note',
        interactionRendererId: 'interpretRecord',
        facts: [
          { id: 'fixture-display-fact', label: 'CLOCK DISPLAY', value: '20:00' },
          { id: 'fixture-actual-fact', label: 'ACTUAL TIME', value: '19:40' },
        ],
        interaction: {
          eyebrow: 'Fixture · Raw record',
          title: 'Interpret the clock note',
          instruction: 'Use only the displayed and actual times.',
          prompt: 'What does the note prove?',
          incorrectText: 'That claim is not supported by these two times.',
          options: [
            {
              id: 'fixture-clock-accurate',
              label: 'The wall clock was accurate.',
            },
            {
              id: 'fixture-clock-fast',
              label: 'The wall clock was twenty minutes fast.',
            },
          ],
          successOptionId: 'fixture-clock-fast',
        },
        completionEffects: [],
        producesObservationIds: ['fixture-clock-offset-observation'],
      },
      {
        evidenceId: 'fixture-form-copy',
        role: 'essential',
        interactionId: 'fixture-highlight-form-source',
        interactionRendererId: 'highlightPhrase',
        facts: [
          { id: 'fixture-form-time-fact', label: 'WRITTEN TIME', value: '20:00' },
          {
            id: 'fixture-form-source-fact',
            label: 'TIME SOURCE',
            value: 'ROOM CLOCK',
          },
        ],
        interaction: {
          eyebrow: 'Fixture · Raw document',
          title: 'Find the form’s time source',
          instruction: 'Highlight the line showing whether the form has an independent clock.',
          prompt: 'Which line controls the reliability of the written time?',
          incorrectText: 'That line records the result, not where its time came from.',
          lines: [
            { id: 'fixture-form-time', text: 'Written time: 20:00' },
            { id: 'fixture-form-source', text: 'Time source: room clock' },
          ],
          successLineId: 'fixture-form-source',
        },
        completionEffects: [],
        producesObservationIds: ['fixture-form-source-observation'],
      },
      {
        evidenceId: 'fixture-corrected-time',
        role: 'supporting',
        interactionId: 'fixture-rotate-time-calibration',
        interactionRendererId: 'rotateMatch',
        facts: [
          { id: 'fixture-route-fact', label: 'TRAIN RECORD', value: '19:40' },
          { id: 'fixture-office-fact', label: 'CORRECTED TIME', value: '19:40' },
        ],
        interaction: {
          eyebrow: 'Fixture · Calibration test',
          title: 'Correct the time dial',
          instruction: 'Rotate the dial from the displayed time to the calibrated time.',
          prompt: 'Can the route and corrected time share one reference?',
          incorrectText: 'The dial is still offset from the corrected route time.',
          initialRotation: 180,
          targetRotation: 0,
          stepDegrees: 45,
          canvasAccessibilityLabel: 'A rotatable clock calibration dial over its corrected reference',
          referenceLabel: 'TRUE TIME',
          symbol: '⌚',
          tapLabel: 'Turn the fixture clock dial right',
          leftLabel: 'Turn the fixture clock dial left',
          rightLabel: 'Turn the fixture clock dial right',
          checkLabel: 'Check the calibrated time',
        },
        completionEffects: [],
        producesObservationIds: ['fixture-route-observation'],
      },
    ],
    observations: [
      {
        id: 'fixture-clock-offset-observation',
        sourceEvidenceIds: ['fixture-clock-note'],
        statement:
          'The wall clock displayed twenty minutes later than the true time.',
      },
      {
        id: 'fixture-form-source-observation',
        sourceEvidenceIds: ['fixture-form-copy'],
        statement:
          'The form copied the wall clock and has no independent timestamp.',
      },
      {
        id: 'fixture-route-observation',
        sourceEvidenceIds: ['fixture-corrected-time'],
        statement:
          'The corrected time no longer conflicts with Sam\'s train journey.',
      },
    ],
    conclusions: [
      {
        id: 'fixture-written-time-unreliable',
        inputItemIds: [
          'fixture-clock-offset-observation',
          'fixture-form-source-observation',
        ],
        connectionRendererId: 'combineItems',
        statement: 'The form\'s written time is unreliable.',
      },
      {
        id: 'fixture-form-does-not-identify-sam',
        inputItemIds: [
          'fixture-written-time-unreliable',
          'fixture-route-observation',
        ],
        connectionRendererId: 'combineItems',
        statement: 'The form cannot place Sam in the office at 20:00.',
      },
    ],
    hypotheses: [
      {
        id: 'fixture-sam-present-hypothesis',
        label: 'Sam signed the form at 20:00',
        rules: [
          {
            itemId: 'fixture-written-time-unreliable',
            effect: 'weakens',
          },
          {
            itemId: 'fixture-form-does-not-identify-sam',
            effect: 'excludes',
          },
        ],
      },
      {
        id: 'fixture-clock-created-false-time',
        label: 'The fast clock created the false timestamp',
        rules: [
          {
            itemId: 'fixture-clock-offset-observation',
            effect: 'supports',
          },
          {
            itemId: 'fixture-written-time-unreliable',
            effect: 'supports',
          },
        ],
      },
    ],
    responses: [
      {
        id: 'fixture-response-clock-cornered',
        text: 'The maintenance note proves the display was fast.',
        nextClaimState: 'cornered',
      },
      {
        id: 'fixture-response-form-incomplete',
        text:
          'The form depends on the clock, but the corrected route completes the argument.',
        nextClaimState: 'pressed',
      },
    ],
    claims: [
      {
        id: 'fixture-inspector-clock-reasoning-claim',
        statementId: 'fixture-inspector-clock-claim',
        textByState: {
          calm:
            'The maintenance note confirmed the wall clock was accurate at eight.',
          pressed: 'I relied on the displayed time when I checked the form.',
          cornered: 'The note says the display was twenty minutes fast.',
        },
        acceptedArguments: [
          {
            id: 'fixture-argument-note-direct',
            itemIds: ['fixture-clock-offset-observation'],
            evidenceIds: ['fixture-clock-note'],
            relationship: 'contradicts',
            strength: 'strong',
            responseId: 'fixture-response-clock-cornered',
            scenarioPackageIds: ['fixture-clock-swap'],
          },
          {
            id: 'fixture-argument-time-conclusion',
            itemIds: ['fixture-written-time-unreliable'],
            evidenceIds: ['fixture-clock-note', 'fixture-form-copy'],
            relationship: 'sourceUnreliable',
            strength: 'strong',
            responseId: 'fixture-response-clock-cornered',
            scenarioPackageIds: ['fixture-clock-swap'],
          },
        ],
      },
      {
        id: 'fixture-office-time-reasoning-claim',
        statementId: 'fixture-clock-claim',
        textByState: {
          calm: 'The wall clock proved Sam signed the form at exactly eight.',
          pressed: 'The form time came only from the wall clock.',
          cornered: 'The corrected time does not place Sam in the office.',
        },
        acceptedArguments: [
          {
            id: 'fixture-argument-form-incomplete',
            itemIds: ['fixture-form-source-observation'],
            evidenceIds: ['fixture-form-copy'],
            relationship: 'doesNotProve',
            strength: 'incomplete',
            responseId: 'fixture-response-form-incomplete',
            scenarioPackageIds: ['fixture-clock-swap'],
          },
          {
            id: 'fixture-argument-route-direct',
            itemIds: ['fixture-form-does-not-identify-sam'],
            evidenceIds: ['fixture-corrected-time'],
            relationship: 'doesNotProve',
            strength: 'strong',
            responseId: 'fixture-response-clock-cornered',
            scenarioPackageIds: ['fixture-clock-swap'],
          },
          {
            id: 'fixture-argument-written-time-unreliable',
            itemIds: ['fixture-written-time-unreliable'],
            evidenceIds: ['fixture-clock-note', 'fixture-form-copy'],
            relationship: 'sourceUnreliable',
            strength: 'strong',
            responseId: 'fixture-response-clock-cornered',
            scenarioPackageIds: ['fixture-clock-swap'],
          },
        ],
      },
    ],
    confidence: {
      strong: 20,
      incomplete: 5,
      misplaced: 0,
      irrelevant: -5,
      repeatedReckless: -10,
    },
    reconstruction: {
      id: 'fixture-time-reconstruction',
      rendererId: 'buildTimeline',
      nodeIds: ['fixture-argument'],
      presentation: {
        eyebrow: 'Fixture theory reconstruction',
        title: 'Prove the false time',
        explanationTitle: 'Build the fixture theory',
        explanation:
          'Order the clock events and attach the findings that prove each step.',
        sequenceKicker: 'STEP 1 · ORDER THE TIME',
        sequenceTitle: 'Place the three events',
        sequenceInstruction:
          'Select an event and place it in the correct timeline position.',
        sequenceProgressLabel: 'EVENTS PLACED',
        selectedEventLabel: 'EVENT IN HAND',
        selectedEventHint: 'Choose the timeline position where it belongs.',
        eventCardsLabel: 'EVENT CARDS',
        checkSequenceLabel: 'Test the fixture sequence',
        sequenceIncompleteTitle: 'The fixture sequence is incomplete',
        sequenceIncompleteText:
          '{correct} of {total} events are correctly placed.',
        sequenceCompleteTitle: 'The fixture timeline holds',
        sequenceCompleteText:
          'Attach the reasoning items that support the ordered events.',
        evidenceKicker: 'STEP 2 · LINK THE PROOF',
        evidenceTitle: 'Support the fixture events',
        evidenceInstruction:
          'Focus an event and attach the finding that proves it.',
        focusedEventLabel: 'EVENT YOU ARE PROVING',
        chooseEventTitle: 'Choose a fixture event',
        chooseEventText: 'Select one event before attaching a finding.',
        proofCardsLabel: 'FIXTURE CASE BOARD',
        proofProgressLabel: 'EVENTS WITH ATTACHED PROOF',
        minimumProofText: 'Attach at least one fixture finding.',
        submitLabel: 'Submit the fixture theory',
        submittedTitle: 'Fixture theory submitted',
        submittedText: 'The fixture outcome is ready for finalisation.',
        submittedKicker: 'FIXTURE FILED',
        submittedSummaryTitle: 'The fixture chain is locked',
        submittedSummaryText:
          'The hidden case proves the same renderer without entering Home.',
        verdictActionLabel: 'Finish the fixture verdict',
      },
      slots: [
        { id: 'fixture-slot-clock-change', label: 'Clock changed' },
        { id: 'fixture-slot-form-copy', label: 'Form copied' },
        { id: 'fixture-slot-alibi-proof', label: 'Alibi corrected' },
      ],
      eventCards: [
        {
          id: 'fixture-event-clock-forward',
          label: 'The wall clock was moved twenty minutes forward',
          correctSlotId: 'fixture-slot-clock-change',
          scenarioPackageIds: ['fixture-clock-swap'],
        },
        {
          id: 'fixture-event-form-copied',
          label: 'The form copied the displayed time',
          correctSlotId: 'fixture-slot-form-copy',
          scenarioPackageIds: ['fixture-clock-swap'],
        },
        {
          id: 'fixture-event-route-corrected',
          label: 'The corrected time matched Sam\'s train journey',
          correctSlotId: 'fixture-slot-alibi-proof',
          scenarioPackageIds: ['fixture-clock-swap'],
        },
      ],
      evidenceLinks: [
        {
          id: 'fixture-link-clock-proof',
          eventCardId: 'fixture-event-clock-forward',
          itemIds: ['fixture-clock-offset-observation'],
        },
        {
          id: 'fixture-link-form-proof',
          eventCardId: 'fixture-event-form-copied',
          itemIds: ['fixture-written-time-unreliable'],
        },
        {
          id: 'fixture-link-route-proof',
          eventCardId: 'fixture-event-route-corrected',
          itemIds: ['fixture-written-time-unreliable'],
        },
      ],
      outcomeRules: [
        {
          id: 'fixture-reasoning-acquittal-rule',
          outcomeId: 'fixture-acquittal',
          scenarioPackageIds: ['fixture-clock-swap'],
          requiredEventCardIds: [
            'fixture-event-clock-forward',
            'fixture-event-form-copied',
            'fixture-event-route-corrected',
          ],
          requiredEvidenceLinkIds: [
            'fixture-link-clock-proof',
            'fixture-link-form-proof',
            'fixture-link-route-proof',
          ],
        },
        {
          id: 'fixture-reasoning-conviction-rule',
          outcomeId: 'fixture-conviction',
          requiredEventCardIds: [],
          requiredEvidenceLinkIds: [],
        },
      ],
    },
    hints: [
      {
        id: 'fixture-clock-observation-hints',
        title: 'Read the altered clock',
        nodeIds: ['fixture-scene'],
        targetType: 'observation',
        targetId: 'fixture-clock-offset-observation',
        levels: [
          {
            id: 'fixture-clock-hint-1',
            text: 'Review the displayed and actual times.',
            rankPenalty: 0,
          },
          {
            id: 'fixture-clock-hint-2',
            text: 'Compare 20:00 with 19:40.',
            rankPenalty: 2,
          },
          {
            id: 'fixture-clock-hint-3',
            text: 'The clock was twenty minutes fast.',
            rankPenalty: 5,
          },
          {
            id: 'fixture-clock-hint-4',
            text:
              'Connect the maintenance note to the form\'s time source.',
            rankPenalty: 10,
          },
        ],
      },
      {
        id: 'fixture-reconstruction-hints',
        title: 'Rebuild the fixture timeline',
        nodeIds: ['fixture-argument'],
        targetType: 'reconstruction',
        targetId: 'fixture-time-reconstruction',
        levels: [
          {
            id: 'fixture-reconstruction-hint-1',
            text: 'Begin with the event that changed the time source.',
            rankPenalty: 0,
          },
          {
            id: 'fixture-reconstruction-hint-2',
            text: 'The form copied the clock before the route was corrected.',
            rankPenalty: 5,
          },
        ],
      },
    ],
    courtEntry: {
      minimumConclusionIds: ['fixture-written-time-unreliable'],
    },
  },
  scenarioPackages: [
    {
      id: 'fixture-clock-swap',
      weight: 1,
      culpritId: 'fixture-witness',
      motiveId: 'hide-late-filing',
      methodId: 'forward-clock-and-false-log',
      activeWitnessIds: ['fixture-inspector', 'fixture-witness'],
      evidencePlacements: [
        {
          evidenceId: 'fixture-clock-note',
          sceneObjectId: 'fixture-maintenance-note',
        },
        {
          evidenceId: 'fixture-form-copy',
          sceneObjectId: 'fixture-form-copy',
        },
      ],
      visualOverrides: [],
      testimonyStatementIds: [
        'fixture-inspector-form-claim',
        'fixture-inspector-clock-claim',
        'fixture-inspector-room-claim',
        'fixture-office-claim',
        'fixture-clock-claim',
        'fixture-form-claim',
      ],
      contradictionRuleIds: [
        'fixture-inspector-contradiction',
        'fixture-clock-contradiction',
      ],
      requiredTruthFlags: ['truth.fixtureClockSwap'],
    },
  ],
  scenarioPresentation: [
    {
      scenarioPackageId: 'fixture-clock-swap',
      strategy: {
        nodeId: 'fixture-strategy',
        decisionId: 'fixture-pack-clock-file',
        fileTab: 'SAM BELL · DEFENCE',
        fileTitle: 'THE CLOCK ALIBI',
        preparedEvidenceIds: [
          'fixture-clock-note',
          'fixture-form-copy',
          'fixture-corrected-time',
        ],
      },
      testimonyRounds: [
        {
          nodeId: 'fixture-inspector-testimony',
          focusSubject: 'maintenance note',
          challenge: {
            witnessClaim: 'The note confirmed the clock was accurate',
            acceptedText:
              'The note says the opposite: the wall clock was twenty minutes fast. The inspector’s version cannot stand.',
          },
        },
        {
          nodeId: 'fixture-testimony',
          focusSubject: 'wall clock',
          challenge: {
            witnessClaim: 'The clock proved the time',
            acceptedText:
              'The corrected time proves the form cannot place Sam in the office at eight.',
          },
        },
      ],
    },
  ],
  reconstructionPresentation: [
    {
      nodeId: 'fixture-argument',
      rendererKind: 'archiveSequence',
      backgroundAssetId: 'fixture-scene-records',
      eyebrow: 'Fixture reconstruction',
      title: 'Rebuild the false time',
      explanationTitle: 'Three short steps',
      explanation:
        'Replay how a fast clock turned an earlier signature into a false eight o’clock accusation.',
      revealKicker: 'FIXTURE STEP VERIFIED',
      nextStageLabel: 'Play the next step',
      completeRevealLabel: 'See the complete fixture',
      finalActionLabel: 'Ask for the verdict',
      earlyExitLabel: 'Stop now and accept the current record',
      culpritKicker: 'THE FIXTURE POINTS TO',
      scenarioPackages: [
        {
          scenarioPackageId: 'fixture-clock-swap',
          stages: [
            {
              argumentLinkId: 'fixture-link-clock',
              kicker: 'FIXTURE 01 · THE CLOCK',
              title: 'Show the twenty-minute offset',
              instruction: 'Tap the wall display to replay the clock change.',
              hotspot: {
                left: '28%',
                top: '8%',
                width: '42%',
                height: '24%',
              },
              marker: 'ALIGN',
              revealTitle: 'The room clock was fast',
              revealText: 'Its display reached 20:00 while the true time was 19:40.',
            },
            {
              argumentLinkId: 'fixture-link-form',
              kicker: 'FIXTURE 02 · THE FORM',
              title: 'Follow the wrong time onto the form',
              instruction: 'Tap the desk to compare the note and the signature.',
              hotspot: {
                left: '6%',
                top: '60%',
                width: '36%',
                height: '28%',
              },
              marker: 'COMPARE',
              revealTitle: 'The form copied the display',
              revealText: 'Its handwritten time repeated the fast clock instead of an independent source.',
            },
            {
              argumentLinkId: 'fixture-link-identity',
              kicker: 'FIXTURE 03 · THE ALIBI',
              title: 'Separate the wrong time from Sam',
              instruction: 'Tap the doorway to finish the fixture theory.',
              hotspot: {
                left: '70%',
                top: '38%',
                width: '25%',
                height: '42%',
              },
              marker: 'REVEAL',
              revealTitle: 'The timestamp cannot identify Sam',
              revealText: 'Once corrected, the form no longer conflicts with Sam’s train journey.',
            },
          ],
          overlays: [],
          finalStamp: {
            kicker: 'THE FIXTURE PROVES',
            statement: 'DISPLAY ≠ TIME',
          },
          culpritSummary:
            'A fast clock, a copied display and a form that could not prove the real time.',
        },
      ],
    },
  ],
  statements: [
    {
      id: 'fixture-inspector-form-claim',
      speakerId: 'fixture-inspector',
      text: 'I checked the disputed form before the hearing began.',
      pressedText:
        'The inspector checked the paper, but did not independently verify its time.',
      tags: ['document', 'inspection'],
      availableWhen: [fixtureScenario],
    },
    {
      id: 'fixture-inspector-clock-claim',
      speakerId: 'fixture-inspector',
      text: 'The maintenance note confirmed the wall clock was accurate at eight.',
      pressedText:
        'The inspector commits to the note as proof that the clock displayed the real time.',
      tags: ['clock', 'maintenance', 'central-claim'],
      availableWhen: [fixtureScenario],
      pressEffects: [
        {
          type: 'setFlag',
          key: 'fixtureInspectorClaimPressed',
          value: true,
        },
      ],
    },
    {
      id: 'fixture-inspector-room-claim',
      speakerId: 'fixture-inspector',
      text: 'I found no record that anybody had changed the room clock.',
      pressedText:
        'That answer makes the maintenance slip on the records desk important.',
      tags: ['clock', 'record'],
      availableWhen: [fixtureScenario],
    },
    {
      id: 'fixture-office-claim',
      speakerId: 'fixture-witness',
      text: 'I found the signed form on the records-room desk.',
      pressedText: 'Finding the form does not establish when somebody signed it.',
      tags: ['document', 'location'],
      availableWhen: [fixtureScenario],
    },
    {
      id: 'fixture-clock-claim',
      speakerId: 'fixture-witness',
      text: 'The wall clock proved Sam signed the form at exactly eight.',
      pressedText:
        'The witness confirms the form time came only from the wall clock.',
      tags: ['clock', 'time', 'central-claim'],
      availableWhen: [fixtureScenario],
      pressEffects: [
        { type: 'setFlag', key: 'fixtureClockClaimPressed', value: true },
      ],
    },
    {
      id: 'fixture-form-claim',
      speakerId: 'fixture-witness',
      text: 'Nothing in the room suggested the written time was wrong.',
      pressedText: 'A maintenance note was left on the same desk as the form.',
      tags: ['document', 'maintenance'],
      availableWhen: [fixtureScenario],
    },
  ],
  contradictionRules: [
    {
      id: 'fixture-inspector-contradiction',
      statementId: 'fixture-inspector-clock-claim',
      acceptedEvidenceIds: ['fixture-clock-note'],
      availableWhen: [fixtureScenario],
      requires: [
        { type: 'evidenceExamined', evidenceId: 'fixture-clock-note' },
        { type: 'flagEquals', key: 'fixtureFilePrepared', value: true },
        {
          type: 'flagEquals',
          key: 'fixtureInspectorClaimPressed',
          value: true,
        },
      ],
      successEffects: [
        {
          type: 'exposeContradiction',
          contradictionId: 'fixture-inspector-contradiction',
        },
        { type: 'admitEvidence', evidenceId: 'fixture-clock-note' },
      ],
      successNextNodeId: 'fixture-testimony',
    },
    {
      id: 'fixture-clock-contradiction',
      statementId: 'fixture-clock-claim',
      acceptedEvidenceIds: ['fixture-corrected-time'],
      availableWhen: [fixtureScenario],
      requires: [
        {
          type: 'evidenceExamined',
          evidenceId: 'fixture-corrected-time',
        },
        { type: 'flagEquals', key: 'fixtureFilePrepared', value: true },
        { type: 'flagEquals', key: 'fixtureClockClaimPressed', value: true },
      ],
      successEffects: [
        {
          type: 'exposeContradiction',
          contradictionId: 'fixture-clock-contradiction',
        },
        { type: 'admitEvidence', evidenceId: 'fixture-corrected-time' },
      ],
      successNextNodeId: 'fixture-argument',
    },
  ],
  nodes: [
    {
      id: 'fixture-briefing',
      type: 'narrative',
      chapter: 'Fixture briefing',
      title: 'A displayed time is not a real time',
      body: 'A fast wall clock created the only timestamp against Sam.',
      actionLabel: 'Inspect the records room',
      transitions: [
        {
          id: 'fixture-open-scene',
          label: 'Inspect the records room',
          nextNodeId: 'fixture-scene',
        },
      ],
    },
    {
      id: 'fixture-scene',
      type: 'visualScene',
      chapter: 'Fixture investigation',
      title: 'Records room',
      locationId: 'fixture-records-room',
      backgroundAssetId: 'fixture-scene-records',
      requiredDiscoveryIdsByScenario: {
        'fixture-clock-swap': ['fixture-clock-note'],
      },
      objects: [
        {
          id: 'fixture-maintenance-note',
          label: 'Maintenance note',
          accessibilityDescription:
            'A maintenance slip resting on the records-room desk.',
          anchor: { x: 0.1, y: 0.62, width: 0.28, height: 0.2 },
          affordance: 'edge',
          interaction: 'inspect',
          effects: [
            { type: 'discoverEvidence', evidenceId: 'fixture-clock-note' },
          ],
        },
      ],
      transitions: [
        {
          id: 'fixture-review-form',
          label: 'Continue to the review room',
          nextNodeId: 'fixture-review-scene',
          availableWhen: [
            fixtureScenario,
            {
              type: 'evidenceDiscovered',
              evidenceId: 'fixture-clock-note',
            },
          ],
        },
      ],
    },
    {
      id: 'fixture-review-scene',
      type: 'visualScene',
      chapter: 'Fixture investigation',
      title: 'Document review room',
      locationId: 'fixture-review-room',
      backgroundAssetId: 'fixture-scene-review',
      requiredDiscoveryIdsByScenario: {
        'fixture-clock-swap': ['fixture-form-copy'],
      },
      objects: [
        {
          id: 'fixture-form-copy',
          label: 'Copied filing form',
          accessibilityDescription:
            'A copied filing form resting on the review table.',
          anchor: { x: 0.58, y: 0.52, width: 0.3, height: 0.24 },
          affordance: 'edge',
          interaction: 'inspect',
          effects: [
            { type: 'discoverEvidence', evidenceId: 'fixture-form-copy' },
          ],
        },
      ],
      transitions: [
        {
          id: 'fixture-test-clock',
          label: 'Test the wall clock',
          nextNodeId: 'fixture-form-layer-puzzle',
          availableWhen: [
            fixtureScenario,
            {
              type: 'evidenceDiscovered',
              evidenceId: 'fixture-form-copy',
            },
          ],
        },
      ],
    },
    {
      id: 'fixture-form-layer-puzzle',
      type: 'evidencePuzzle',
      chapter: 'Fixture layer proof',
      title: 'Align the document references',
      puzzleId: 'fixture-align-form-layer',
      puzzleKind: 'alignLayers',
      evidenceId: 'fixture-corrected-time',
      fallbackMode: 'stepControls',
      successEffects: [
        { type: 'examineEvidence', evidenceId: 'fixture-corrected-time' },
      ],
      transitions: [
        {
          id: 'fixture-open-clock-layer',
          label: 'Test a vertical layer',
          nextNodeId: 'fixture-clock-layer-puzzle',
        },
      ],
    },
    {
      id: 'fixture-clock-layer-puzzle',
      type: 'evidencePuzzle',
      chapter: 'Fixture layer proof',
      title: 'Align the calibration marks',
      puzzleId: 'fixture-align-clock-layer',
      puzzleKind: 'alignLayers',
      evidenceId: 'fixture-corrected-time',
      fallbackMode: 'stepControls',
      successEffects: [
        { type: 'examineEvidence', evidenceId: 'fixture-corrected-time' },
      ],
      transitions: [
        {
          id: 'fixture-open-route-layer',
          label: 'Test a two-axis layer',
          nextNodeId: 'fixture-route-layer-puzzle',
        },
      ],
    },
    {
      id: 'fixture-route-layer-puzzle',
      type: 'evidencePuzzle',
      chapter: 'Fixture layer proof',
      title: 'Align the corrected route',
      puzzleId: 'fixture-align-route-layer',
      puzzleKind: 'alignLayers',
      evidenceId: 'fixture-corrected-time',
      fallbackMode: 'stepControls',
      successEffects: [
        { type: 'examineEvidence', evidenceId: 'fixture-corrected-time' },
      ],
      transitions: [
        {
          id: 'fixture-open-clock-test',
          label: 'Finish with the clock dial',
          nextNodeId: 'fixture-clock-puzzle',
        },
      ],
    },
    {
      id: 'fixture-clock-puzzle',
      type: 'evidencePuzzle',
      chapter: 'Fixture verification',
      title: 'Correct the fast clock',
      puzzleId: 'fixture-align-clock',
      puzzleKind: 'rotateMatch',
      evidenceId: 'fixture-corrected-time',
      fallbackMode: 'stepControls',
      successEffects: [
        { type: 'examineEvidence', evidenceId: 'fixture-clock-note' },
        {
          type: 'examineEvidence',
          evidenceId: 'fixture-corrected-time',
        },
      ],
      transitions: [
        {
          id: 'fixture-prepare-trial',
          label: 'Prepare the clock file',
          nextNodeId: 'fixture-strategy',
        },
      ],
    },
    {
      id: 'fixture-strategy',
      type: 'resourceDecision',
      chapter: 'Fixture preparation',
      title: 'Pack the clock file',
      decisions: [
        {
          id: 'fixture-pack-clock-file',
          label: 'Prepare the corrected time',
          description: 'Put the note and corrected dial together.',
          effects: [
            {
              type: 'setFlag',
              key: 'fixtureFilePrepared',
              value: true,
            },
            { type: 'changeActions', amount: -1 },
          ],
          nextNodeId: 'fixture-inspector-testimony',
        },
      ],
    },
    {
      id: 'fixture-inspector-testimony',
      type: 'testimony',
      chapter: 'Fixture cross-examination',
      title: 'The maintenance record',
      witnessIds: ['fixture-inspector'],
      statementIds: [
        'fixture-inspector-form-claim',
        'fixture-inspector-clock-claim',
        'fixture-inspector-room-claim',
      ],
      contradictionRuleIds: ['fixture-inspector-contradiction'],
      failedPresentationEffects: [
        { type: 'changeCredibility', amount: -20 },
      ],
      transitions: [
        {
          id: 'fixture-inspector-rest-case',
          label: 'End the fixture questioning',
          nextNodeId: 'fixture-verdict',
        },
      ],
    },
    {
      id: 'fixture-testimony',
      type: 'testimony',
      chapter: 'Fixture cross-examination',
      title: 'The displayed time',
      witnessIds: ['fixture-witness'],
      statementIds: [
        'fixture-office-claim',
        'fixture-clock-claim',
        'fixture-form-claim',
      ],
      contradictionRuleIds: ['fixture-clock-contradiction'],
      failedPresentationEffects: [
        { type: 'changeCredibility', amount: -20 },
      ],
      transitions: [
        {
          id: 'fixture-rest-case',
          label: 'End the fixture questioning',
          nextNodeId: 'fixture-verdict',
        },
      ],
    },
    {
      id: 'fixture-argument',
      type: 'argument',
      chapter: 'Fixture closing argument',
      title: 'Explain the false time',
      minimumLinks: 2,
      propositions: [
        { id: 'fixture-proposition-clock', label: 'The clock was fast' },
        { id: 'fixture-proposition-form', label: 'The form copied it' },
        {
          id: 'fixture-proposition-identity',
          label: 'The wrong time cannot identify Sam',
        },
      ],
      slots: [
        { id: 'fixture-slot-clock', label: 'Correct the clock' },
        { id: 'fixture-slot-form', label: 'Challenge the form' },
        { id: 'fixture-slot-identity', label: 'Protect the client' },
      ],
      validLinks: [
        {
          id: 'fixture-link-clock',
          slotId: 'fixture-slot-clock',
          propositionId: 'fixture-proposition-clock',
          evidenceIds: ['fixture-clock-note', 'fixture-corrected-time'],
          availableWhen: [fixtureScenario],
        },
        {
          id: 'fixture-link-form',
          slotId: 'fixture-slot-form',
          propositionId: 'fixture-proposition-form',
          evidenceIds: ['fixture-form-copy'],
          availableWhen: [fixtureScenario],
        },
        {
          id: 'fixture-link-identity',
          slotId: 'fixture-slot-identity',
          propositionId: 'fixture-proposition-identity',
          evidenceIds: ['fixture-corrected-time'],
          availableWhen: [fixtureScenario],
        },
      ],
      transitions: [
        {
          id: 'fixture-present-closing',
          label: 'Ask for the verdict',
          nextNodeId: 'fixture-verdict',
        },
      ],
    },
    {
      id: 'fixture-verdict',
      type: 'verdict',
      chapter: 'Fixture verdict',
      title: 'The fixture court decides',
    },
  ],
  outcomes: [
    {
      id: 'fixture-acquittal',
      rank: 100,
      category: 'acquittal',
      conditions: [
        fixtureScenario,
        {
          type: 'contradictionExposed',
          contradictionId: 'fixture-inspector-contradiction',
        },
        {
          type: 'contradictionExposed',
          contradictionId: 'fixture-clock-contradiction',
        },
        { type: 'argumentLinksAtLeast', value: 3 },
        {
          type: 'evidenceAdmitted',
          evidenceId: 'fixture-corrected-time',
        },
        { type: 'credibilityAtLeast', value: 1 },
      ],
      title: 'Fixture passed',
      summary:
        'The shared engine accepted the second definition and resolved its successful verdict.',
      endingAssetId: 'fixture-ending-passed',
    },
    {
      id: 'fixture-conviction',
      rank: 0,
      category: 'conviction',
      conditions: [],
      title: 'Fixture case lost',
      summary:
        'The defence stopped before proving that the displayed time was false.',
      endingAssetId: 'fixture-ending-failed',
    },
  ],
};
