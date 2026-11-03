/**
 * Module: src/courtroom/data/lastEncore.js
 *
 * Defines Case 2 content, two locations and three isolated seeded cover-up packages.
 * Scenario-scoped evidence, witnesses and outcomes must remain internally coherent.
 */
// Every generated observation retains its physical source so the shared board can
// communicate the cross-location reasoning central to Case 2.
const encoreEvidenceSourceById = Object.freeze({
  'encore-incident-geometry': {
    locationId: 'encore-main-stage-location',
    locationLabel: 'MAIN STAGE',
  },
  'encore-red-tool': {
    locationId: 'encore-main-stage-location',
    locationLabel: 'MAIN STAGE',
  },
  'encore-safety-tag': {
    locationId: 'encore-main-stage-location',
    locationLabel: 'MAIN STAGE',
  },
  'encore-manual-override-trace': {
    locationId: 'encore-main-stage-location',
    locationLabel: 'MAIN STAGE',
  },
  'encore-doubled-stage-mark': {
    locationId: 'encore-main-stage-location',
    locationLabel: 'MAIN STAGE',
  },
  'encore-counterweight-gap': {
    locationId: 'encore-main-stage-location',
    locationLabel: 'MAIN STAGE',
  },
  'encore-cue-console-history': {
    locationId: 'encore-control-booth-location',
    locationLabel: 'CONTROL BOOTH',
  },
  'encore-booth-sight-line': {
    locationId: 'encore-control-booth-location',
    locationLabel: 'CONTROL BOOTH',
  },
  'encore-torn-cue-strip': {
    locationId: 'encore-control-booth-location',
    locationLabel: 'CONTROL BOOTH',
  },
  'encore-prompt-book-page': {
    locationId: 'encore-control-booth-location',
    locationLabel: 'CONTROL BOOTH',
  },
  'encore-rehearsal-photo': {
    locationId: 'encore-control-booth-location',
    locationLabel: 'CONTROL BOOTH',
  },
  'encore-current-stage-photo': {
    locationId: 'encore-control-booth-location',
    locationLabel: 'CONTROL BOOTH',
  },
  'encore-signed-manifest': {
    locationId: 'encore-control-booth-location',
    locationLabel: 'CONTROL BOOTH',
  },
  'encore-current-rail-photo': {
    locationId: 'encore-control-booth-location',
    locationLabel: 'CONTROL BOOTH',
  },
});

// Factory pairs raw evidence with the observation it can produce. It removes
// repetitive structure while leaving each authored fact explicit in the data below.
function createEncoreReasoningPair(spec, interactionRendererId, interaction) {
  const scenarioScope = Array.isArray(spec.scenarioPackageIds)
    ? { scenarioPackageIds: spec.scenarioPackageIds }
    : {};
  const observationId = 'observation-' + spec.evidenceId;
  const source = encoreEvidenceSourceById[spec.evidenceId];

  return {
    evidenceItem: {
      evidenceId: spec.evidenceId,
      interactionId: 'examine-' + spec.evidenceId,
      interactionRendererId,
      role: spec.role,
      ...scenarioScope,
      facts: spec.facts,
      interaction: {
        eyebrow: spec.eyebrow ?? 'EVIDENCE TEST',
        title: spec.title,
        instruction: spec.instruction,
        prompt: spec.prompt,
        incorrectText: spec.incorrectText,
        ...interaction,
      },
      producesObservationIds: [observationId],
      completionEffects: [],
    },
    observation: {
      id: observationId,
      statement: spec.statement,
      sourceEvidenceIds: [spec.evidenceId],
      sourceLocationId: source?.locationId,
      sourceLocationLabel: source?.locationLabel,
      ...scenarioScope,
    },
  };
}

function selectEncoreFacts(spec) {
  return createEncoreReasoningPair(spec, 'linkFacts', {
    successFactIds: spec.successFactIds,
  });
}

function highlightEncoreFact(spec) {
  return createEncoreReasoningPair(spec, 'documentTarget', {
    lines: spec.facts.map((fact) => ({
      id: fact.id,
      text: fact.label + ': ' + fact.value,
    })),
    successLineId: spec.successFactId,
  });
}

const encoreReasoningPairs = [
  highlightEncoreFact({
    evidenceId: 'encore-incident-geometry',
    role: 'optional',
    title: 'Separate movement from identity',
    instruction:
      'Use only what the physical damage records. Do not add a person the clamp cannot identify.',
    prompt: 'What can this impact pattern actually prove?',
    incorrectText:
      'The clamp records direction, not the identity of the person controlling the rig.',
    facts: [
      { id: 'impact-path', label: 'IMPACT PATH', value: 'ABOVE / REAR' },
      { id: 'landing', label: 'LANDING', value: 'DOWNSTAGE CENTRE' },
      { id: 'operator', label: 'IDENTIFIES OPERATOR', value: 'NO' },
    ],
    successFactId: 'operator',
    statement:
      'The impact direction explains the light’s path but cannot identify who controlled it.',
  }),
  highlightEncoreFact({
    evidenceId: 'encore-red-tool',
    role: 'supporting',
    title: 'Read the placement, not the owner',
    instruction:
      'Find the physical detail that makes the tool’s ladder position suspicious.',
    prompt: 'Which line shows the tool was placed there recently?',
    incorrectText:
      'Ownership explains whose tool it is. Look for the trace that dates its position.',
    facts: [
      { id: 'tool-owner', label: 'OWNER', value: 'DEVON HALE' },
      { id: 'tool-location', label: 'FOUND', value: 'ACCESS LADDER' },
      { id: 'tool-dust', label: 'DUST GAP', value: 'RECENT PLACEMENT' },
    ],
    successFactId: 'tool-dust',
    statement:
      'A clean dust gap shows Devon’s tool was placed on the ladder recently; ownership does not prove who positioned it.',
  }),
  selectEncoreFacts({
    evidenceId: 'encore-safety-tag',
    role: 'essential',
    title: 'Fix the safe starting point',
    instruction:
      'Connect the two fields that establish the rig’s condition when Devon finished his inspection.',
    prompt: 'Which details establish the safe starting state?',
    incorrectText:
      'The signer identifies the inspector, not the rig’s condition. Connect the check time to the recorded status.',
    facts: [
      { id: 'tag-signer', label: 'SIGNED BY', value: 'DEVON HALE' },
      { id: 'tag-time', label: 'CHECK TIME', value: '18:00' },
      { id: 'tag-status', label: 'STATUS', value: 'SAFE' },
    ],
    successFactIds: ['tag-time', 'tag-status'],
    statement:
      'Devon’s signed tag establishes that the lighting rig was safe at 18:00.',
  }),
  selectEncoreFacts({
    evidenceId: 'encore-manual-override-trace',
    role: 'essential',
    scenarioPackageIds: ['override-coverup'],
    title: 'Date the forced movement',
    instruction:
      'Connect the trace with its timing to decide whether it existed during Devon’s check.',
    prompt: 'Which details prove a later manual movement?',
    incorrectText:
      'Exceeding the line shows danger, but the trace and its timing place that danger after the inspection.',
    facts: [
      { id: 'override-limit', label: 'SAFE MARK', value: 'EXCEEDED' },
      { id: 'override-trace', label: 'TRACE', value: 'OVER FRESH PAINT' },
      { id: 'override-time', label: 'TIMING', value: 'AFTER 18:00 CHECK' },
    ],
    successFactIds: ['override-trace', 'override-time'],
    statement:
      'The override cable crossed fresh paint after the 18:00 check, proving somebody forced a later movement.',
  }),
  selectEncoreFacts({
    evidenceId: 'encore-doubled-stage-mark',
    role: 'essential',
    scenarioPackageIds: ['moved-mark'],
    title: 'Compare the two floor marks',
    instruction:
      'Connect the newer physical trace with the time relationship it creates.',
    prompt: 'Which details prove Celeste’s position changed later?',
    incorrectText:
      'The old mark fixes the starting point. Use the clean new strip and its timing to prove the intervention.',
    facts: [
      { id: 'mark-old', label: 'OLD MARK', value: 'SIGNED / DUSTED' },
      { id: 'mark-new', label: 'NEW MARK', value: 'CLEAN GLOW TAPE' },
      { id: 'mark-time', label: 'TIMING', value: 'AFTER 18:00 CHECK' },
    ],
    successFactIds: ['mark-new', 'mark-time'],
    statement:
      'Clean glow tape crosses the older signed mark, proving Celeste’s position changed after Devon’s inspection.',
  }),
  selectEncoreFacts({
    evidenceId: 'encore-counterweight-gap',
    role: 'essential',
    scenarioPackageIds: ['counterweight-fraud'],
    title: 'Date the missing weight',
    instruction:
      'Connect the fresh physical edge with the inspection timeline.',
    prompt: 'Which details prove the weight disappeared later?',
    incorrectText:
      'The missing mass explains instability. The dust edge and timing show when the removal happened.',
    facts: [
      { id: 'weight-mass', label: 'MISSING', value: '8 KG BLOCK' },
      { id: 'weight-edge', label: 'DUST EDGE', value: 'FRESH REMOVAL' },
      { id: 'weight-time', label: 'TIMING', value: 'AFTER 18:00 CHECK' },
    ],
    successFactIds: ['weight-edge', 'weight-time'],
    statement:
      'The clean eight-kilogram gap postdates Devon’s balance check, proving the weight was removed later.',
  }),
  selectEncoreFacts({
    evidenceId: 'encore-cue-console-history',
    role: 'essential',
    title: 'Fix the dangerous command in time',
    instruction:
      'Connect the machine command with the moment it was executed.',
    prompt: 'Which details place the dangerous movement after the inspection?',
    incorrectText:
      'The show phase provides context. The command and timestamp establish the later movement.',
    facts: [
      { id: 'console-command', label: 'COMMAND', value: 'LOWER LX-3' },
      { id: 'console-time', label: 'TIME', value: '20:47' },
      { id: 'console-phase', label: 'PHASE', value: 'FINAL ENCORE' },
    ],
    successFactIds: ['console-command', 'console-time'],
    statement:
      'The console lowered LX-3 at 20:47, two hours and forty-seven minutes after Devon’s inspection.',
  }),
  highlightEncoreFact({
    evidenceId: 'encore-booth-sight-line',
    role: 'optional',
    title: 'Test what the operator could see',
    instruction:
      'Find the blind spot that limits what a booth witness can claim about the planted tool.',
    prompt: 'Which line prevents the booth view from identifying who placed the tool?',
    incorrectText:
      'Seeing the stage and light path does not establish visibility of the access ladder.',
    facts: [
      { id: 'sight-stage', label: 'STAGE', value: 'VISIBLE' },
      { id: 'sight-light', label: 'LIGHT PATH', value: 'VISIBLE' },
      { id: 'sight-ladder', label: 'ACCESS LADDER', value: 'HIDDEN' },
    ],
    successFactId: 'sight-ladder',
    statement:
      'The booth operator could see the stage but not the access ladder, so the booth view cannot identify who placed Devon’s tool.',
  }),
  highlightEncoreFact({
    evidenceId: 'encore-torn-cue-strip',
    role: 'essential',
    scenarioPackageIds: ['override-coverup'],
    title: 'Read the removed instruction',
    instruction:
      'Find the command that must be restored to the live show sequence.',
    prompt: 'Which line names the dangerous movement?',
    incorrectText:
      'The handwriting and torn edge help authenticate the strip. First identify the command itself.',
    facts: [
      { id: 'strip-text', label: 'TEXT', value: 'LOWER LX-3' },
      { id: 'strip-hand', label: 'HAND', value: 'STAGE-MANAGER NOTE' },
      { id: 'strip-edge', label: 'EDGE', value: 'TORN' },
    ],
    successFactId: 'strip-text',
    statement:
      'The torn strip contains the command “LOWER LX-3”, but its place in the show must still be restored.',
  }),
  highlightEncoreFact({
    evidenceId: 'encore-prompt-book-page',
    role: 'essential',
    scenarioPackageIds: ['override-coverup'],
    title: 'Locate the missing cue',
    instruction:
      'Find the numbered gap where one removed instruction could fit.',
    prompt: 'Which line fixes the missing insert’s position?',
    incorrectText:
      'Authorship matters later. The numbered sequence establishes where the strip belongs.',
    facts: [
      { id: 'book-cues', label: 'VISIBLE CUES', value: '41 → 42' },
      { id: 'book-gap', label: 'PAPER GAP', value: 'ONE INSERT' },
      { id: 'book-control', label: 'CONTROLLED BY', value: 'STAGE MANAGER' },
    ],
    successFactId: 'book-cues',
    statement:
      'The prompt book jumps from cue 41 to cue 42 across a one-insert gap that can receive the torn strip.',
  }),
  highlightEncoreFact({
    evidenceId: 'encore-rehearsal-photo',
    role: 'essential',
    scenarioPackageIds: ['moved-mark'],
    title: 'Establish the original position',
    instruction:
      'Find the fixed visual reference that lets two photographs be compared.',
    prompt: 'Which detail makes the rehearsal image a reliable base layer?',
    incorrectText:
      'The performer and signature identify the record. Fixed scenery makes its position comparable.',
    facts: [
      { id: 'rehearsal-performer', label: 'PERFORMER', value: 'CELESTE ARNO' },
      { id: 'rehearsal-mark', label: 'MARK', value: 'DOWNSTAGE A' },
      { id: 'rehearsal-reference', label: 'REFERENCE', value: 'FIXED SCENERY EDGES' },
    ],
    successFactId: 'rehearsal-reference',
    statement:
      'The signed rehearsal photograph fixes Celeste’s original mark against scenery that can be aligned later.',
  }),
  selectEncoreFacts({
    evidenceId: 'encore-current-stage-photo',
    role: 'essential',
    scenarioPackageIds: ['moved-mark'],
    title: 'Separate the set from the mark',
    instruction:
      'Connect what stayed fixed with what changed in the later image.',
    prompt: 'Which details isolate the moved floor mark?',
    incorrectText:
      'The timestamp dates the image. Compare the unchanged scenery with the altered position.',
    facts: [
      { id: 'current-time', label: 'TIME', value: '20:46' },
      { id: 'current-scenery', label: 'SCENERY', value: 'UNCHANGED' },
      { id: 'current-mark', label: 'GLOW MARK', value: 'SHIFTED INWARD' },
    ],
    successFactIds: ['current-scenery', 'current-mark'],
    statement:
      'The encore photograph keeps the scenery fixed while the glow mark shifts inward toward LX-3.',
  }),
  highlightEncoreFact({
    evidenceId: 'encore-signed-manifest',
    role: 'essential',
    scenarioPackageIds: ['counterweight-fraud'],
    title: 'Read the approved rail plan',
    instruction:
      'Find the exact requirement that the current rail photograph must satisfy.',
    prompt: 'Which line fixes what belongs in rail position 6?',
    incorrectText:
      'Approval and authority authenticate the plan. The numbered position states the required weight.',
    facts: [
      { id: 'manifest-position', label: 'POSITION 6', value: '8 KG' },
      { id: 'manifest-approved', label: 'APPROVED', value: '10:15' },
      { id: 'manifest-authority', label: 'AUTHORITY', value: 'ADRIAN CROSS' },
    ],
    successFactId: 'manifest-position',
    statement:
      'The signed LX-3 manifest requires an eight-kilogram block at rail position 6.',
  }),
  selectEncoreFacts({
    evidenceId: 'encore-current-rail-photo',
    role: 'essential',
    scenarioPackageIds: ['counterweight-fraud'],
    title: 'Read the rail as found',
    instruction:
      'Connect the empty numbered position with the condition of its lock.',
    prompt: 'Which details show what changed without a broken lock?',
    incorrectText:
      'The line name identifies the rail. Position 6 and the intact lock show the unexplained difference.',
    facts: [
      { id: 'rail-line', label: 'LINE', value: 'LX-3' },
      { id: 'rail-position', label: 'POSITION 6', value: 'EMPTY' },
      { id: 'rail-lock', label: 'LOCK', value: 'INTACT' },
    ],
    successFactIds: ['rail-position', 'rail-lock'],
    statement:
      'The current LX-3 photograph shows position 6 empty behind an intact lock.',
  }),
];

const encoreReasoningConclusions = [
  {
    id: 'conclusion-encore-override-after-check',
    token: {
      icon: '18+',
      label: 'CHANGE AFTER CHECK',
      detail: 'The dangerous intervention happened after Devon signed the rig safe.',
    },
    scenarioPackageIds: ['override-coverup'],
    inputItemIds: [
      'observation-encore-safety-tag',
      'observation-encore-manual-override-trace',
      'observation-encore-cue-console-history',
    ],
    connectionRendererId: 'combineItems',
    sourceLocationLabel: 'MAIN STAGE ↔ CONTROL BOOTH',
    statement:
      'The rig was safe at 18:00, but the later cable trace and 20:47 console command prove a post-inspection override.',
  },
  {
    id: 'conclusion-encore-override-live-cue',
    token: {
      icon: 'LX3',
      label: 'LIVE OVERRIDE',
      detail: 'The restored command entered the encore sequence at 20:47.',
    },
    scenarioPackageIds: ['override-coverup'],
    inputItemIds: [
      'observation-encore-manual-override-trace',
      'observation-encore-torn-cue-strip',
      'observation-encore-cue-console-history',
    ],
    connectionRendererId: 'combineItems',
    sourceLocationLabel: 'MAIN STAGE ↔ CONTROL BOOTH',
    statement:
      'The stage trace and torn LX-3 strip match the live console command that forced the dangerous movement at 20:47.',
  },
  {
    id: 'conclusion-encore-mark-after-check',
    token: {
      icon: '20+',
      label: 'MARK MOVED LATER',
      detail: 'The altered stage mark appeared after the safe inspection.',
    },
    scenarioPackageIds: ['moved-mark'],
    inputItemIds: [
      'observation-encore-safety-tag',
      'observation-encore-doubled-stage-mark',
      'observation-encore-current-stage-photo',
    ],
    connectionRendererId: 'combineItems',
    sourceLocationLabel: 'MAIN STAGE ↔ CONTROL BOOTH',
    statement:
      'The safety tag, clean doubled tape and 20:46 booth image place Celeste’s moved position after Devon’s check.',
  },
  {
    id: 'conclusion-encore-mark-photo-shift',
    token: {
      icon: 'IMG',
      label: 'PHOTO SHIFT',
      detail: 'Aligned scenes isolate one movement: Celeste’s position mark.',
    },
    scenarioPackageIds: ['moved-mark'],
    inputItemIds: [
      'observation-encore-doubled-stage-mark',
      'observation-encore-rehearsal-photo',
      'observation-encore-current-stage-photo',
    ],
    connectionRendererId: 'combineItems',
    sourceLocationLabel: 'MAIN STAGE ↔ CONTROL BOOTH',
    statement:
      'With the scenery fixed, the photographs prove Celeste’s mark shifted inward toward LX-3.',
  },
  {
    id: 'conclusion-encore-weight-after-check',
    token: {
      icon: '8KG',
      label: 'WEIGHT REMOVED LATER',
      detail: 'The counterweight vanished after Devon’s safe inspection.',
    },
    scenarioPackageIds: ['counterweight-fraud'],
    inputItemIds: [
      'observation-encore-safety-tag',
      'observation-encore-counterweight-gap',
      'observation-encore-current-rail-photo',
    ],
    connectionRendererId: 'combineItems',
    sourceLocationLabel: 'MAIN STAGE ↔ CONTROL BOOTH',
    statement:
      'The signed balance check, clean stage gap and current rail image prove the eight-kilogram block disappeared later.',
  },
  {
    id: 'conclusion-encore-weight-manifest-mismatch',
    token: {
      icon: 'P6',
      label: 'EMPTY POSITION 6',
      detail: 'The signed manifest conflicts with the locked rail as found.',
    },
    scenarioPackageIds: ['counterweight-fraud'],
    inputItemIds: [
      'observation-encore-counterweight-gap',
      'observation-encore-signed-manifest',
      'observation-encore-current-rail-photo',
    ],
    connectionRendererId: 'combineItems',
    sourceLocationLabel: 'MAIN STAGE ↔ CONTROL BOOTH',
    statement:
      'Rail position 6 should contain eight kilograms but was found empty behind an intact lock.',
  },
];

const encoreReasoningHypotheses = [
  {
    id: 'hypothesis-devon-check-caused-drop',
    label: 'Devon’s 18:00 inspection caused the falling light',
    rules: [
      {
        itemId: 'observation-encore-safety-tag',
        effect: 'weakens',
      },
      {
        itemId: 'conclusion-encore-override-after-check',
        effect: 'excludes',
      },
      {
        itemId: 'conclusion-encore-mark-after-check',
        effect: 'excludes',
      },
      {
        itemId: 'conclusion-encore-weight-after-check',
        effect: 'excludes',
      },
    ],
  },
  {
    id: 'hypothesis-later-theatre-intervention',
    label: 'Somebody changed the theatre after Devon’s check',
    rules: encoreReasoningConclusions.map((conclusion) => ({
      itemId: conclusion.id,
      effect: 'supports',
    })),
  },
  {
    id: 'hypothesis-tool-identifies-devon',
    label: 'The red tool’s position identifies Devon as the operator',
    rules: [
      {
        itemId: 'observation-encore-red-tool',
        effect: 'weakens',
      },
      {
        itemId: 'observation-encore-booth-sight-line',
        effect: 'weakens',
      },
    ],
  },
];

// These guards isolate the three cover-up packages. The validator checks that each
// seeded route can reach a coherent witness, evidence chain and outcome.
const overrideScenario = {
  type: 'scenarioPackageIs',
  scenarioPackageId: 'override-coverup',
};

const movedMarkScenario = {
  type: 'scenarioPackageIs',
  scenarioPackageId: 'moved-mark',
};

const counterweightScenario = {
  type: 'scenarioPackageIs',
  scenarioPackageId: 'counterweight-fraud',
};

// The generic runtime consumes this definition exactly as it consumes Case 1;
// differences in length and mechanics arise from data and registered renderers.
export const lastEncoreCase = {
  id: 'last-encore',
  title: 'The Last Encore',
  subtitle: 'The People v. Devon Hale',
  description:
    'A stage light falls during a sold-out encore. Prove the theatre changed after Devon signed it safe, then expose who intervened later and why.',
  durationMinutes: 12,
  difficulty: 'Intermediate',
  startNodeId: 'encore-briefing',
  characters: [
    {
      id: 'devon',
      name: 'Devon Hale',
      role: 'Client · junior lighting technician',
    },
    {
      id: 'celeste',
      name: 'Celeste Arno',
      role: 'Lead performer',
    },
    {
      id: 'judge',
      name: 'Judge Imani Cole',
      role: 'Trial judge',
    },
    {
      id: 'crown',
      name: 'Marcus Reed',
      role: 'Opposing counsel',
    },
    {
      id: 'calder',
      name: 'Ruth Calder',
      role: 'Independent venue safety inspector',
      portraitAssetId: 'encore-portrait-ruth',
    },
    {
      id: 'venn',
      name: 'Mara Venn',
      role: 'Stage manager',
      portraitAssetId: 'encore-portrait-mara',
    },
    {
      id: 'ash',
      name: 'Leo Ash',
      role: 'Understudy',
      portraitAssetId: 'encore-portrait-leo',
    },
    {
      id: 'cross',
      name: 'Adrian Cross',
      role: 'Theatre producer',
      portraitAssetId: 'encore-portrait-adrian',
    },
  ],
  locations: [
    {
      id: 'encore-main-stage-location',
      name: 'Calder Theatre main stage',
      backgroundAssetId: 'encore-scene-stage',
    },
    {
      id: 'encore-control-booth-location',
      name: 'Calder Theatre control booth',
      backgroundAssetId: 'encore-scene-booth',
    },
  ],
  briefingPresentation: [
    {
      nodeId: 'encore-briefing',
      eyebrow: 'Case 02 · Calder Theatre',
      title: 'A safe check. A falling light.',
      actionLabel: 'Enter the main stage',
      continueLabel: 'Continue briefing',
      conversationPrompt:
        'Tap continue to hear what happened before you inspect the theatre.',
      backgroundAssetId: 'encore-scene-stage',
      caseLabel: 'THE PEOPLE v.',
      clientLabel: 'DEVON HALE',
      dialogue: [
        {
          avatar: 'DH',
          speaker: 'DEVON · YOUR CLIENT',
          text: 'I checked the rig at six and signed it safe. During the encore, the light dropped into Celeste’s path.',
        },
        {
          avatar: 'YOU',
          speaker: 'YOU · DEFENCE COUNSEL',
          text: 'Celeste survived. But your tool was found on the access ladder, so the court thinks you caused the drop.',
        },
        {
          avatar: 'DH',
          speaker: 'DEVON · YOUR CLIENT',
          text: 'Somebody changed the stage after I left. Please prove my inspection was not the thing that hurt her.',
        },
      ],
      storyBeats: [
        {
          title: 'Devon signed the rig safe at 18:00',
          text: 'That signature blames him unless you can prove a later change.',
        },
        {
          title: 'The dangerous movement happened at 20:47',
          text: 'The final encore gives somebody almost three hours to intervene.',
        },
        {
          title: 'A red tool points at Devon',
          text: 'Its position looks convincing, but position alone does not prove who used it.',
        },
      ],
      missionTitle: 'Your defence mission',
      missionText:
        'Inspect the stage and control booth, prove what changed after six, then break both witness stories before rebuilding the encore.',
    },
  ],
  investigationPresentation: [
    {
      sceneNodeId: 'encore-main-stage',
      eyebrow: 'Theatre investigation · Location 1 of 2',
      title: 'Read the stage after the impact',
      instructionTitle: 'Start with what physically changed',
      instructionText:
        'Establish Devon’s safe starting point, test the tool placement and prove the later physical change. The impact clamp is optional context.',
      sceneAccessibilityLabel:
        'Calder Theatre stage after a lighting incident, with a fallen clamp, red tool, safety tag and one later physical change to inspect',
      inspections: [
        {
          sceneObjectId: 'encore-fallen-clamp',
          evidenceId: 'encore-incident-geometry',
          hotspot: { left: '18%', top: '69%', width: '29%', height: '22%' },
          focus: { x: 0.33, y: 0.79, zoom: 2.15 },
          roomLabel: 'Main stage · fallen light clamp',
          observe:
            'The clamp struck the stage from above and slightly behind Celeste’s encore position. It proves how the light travelled, not who released it.',
          thought:
            'Useful geometry, but I cannot turn damage direction into a person’s identity.',
          artifact: {
            kind: 'report',
            stamp: 'INCIDENT SCENE',
            title: 'FALLEN LIGHT CLAMP',
            fields: [
              { label: 'IMPACT', value: 'DOWNSTAGE CENTRE' },
              { label: 'DIRECTION', value: 'ABOVE / REAR' },
              { label: 'IDENTIFIES OPERATOR', value: 'NO' },
            ],
            note: 'Damage direction records movement, not control.',
          },
        },
        {
          sceneObjectId: 'encore-red-tool',
          evidenceId: 'encore-red-tool',
          hotspot: { left: '68%', top: '58%', width: '24%', height: '15%' },
          focus: { x: 0.79, y: 0.68, zoom: 2.25 },
          roomLabel: 'Access ladder · Devon’s red tool',
          observe:
            'Devon’s adjustment tool rests on the ladder, but a clean rectangular gap in the surrounding dust shows it was placed there recently.',
          thought:
            'The tool belongs to Devon. The dust says its position may belong to somebody else.',
          artifact: {
            kind: 'report',
            stamp: 'PHYSICAL TRACE',
            title: 'RED ADJUSTMENT TOOL',
            fields: [
              { label: 'OWNER', value: 'DEVON HALE' },
              { label: 'FOUND', value: 'ACCESS LADDER' },
              { label: 'DUST GAP', value: 'RECENT PLACEMENT' },
            ],
            note: 'Ownership does not establish who moved or used the tool.',
          },
        },
        {
          sceneObjectId: 'encore-safety-tag',
          evidenceId: 'encore-safety-tag',
          hotspot: { left: '10%', top: '39%', width: '25%', height: '23%' },
          focus: { x: 0.23, y: 0.5, zoom: 2.2 },
          roomLabel: 'Rig rail · signed safety tag',
          observe:
            'Devon signed the rig safe at 18:00. The tag is intact and predates the 20:47 encore by two hours and forty-seven minutes.',
          thought:
            'The signature fixes the safe starting point. Now I need proof of a later change.',
          artifact: {
            kind: 'report',
            stamp: 'SAFETY CHECK',
            title: 'LIGHTING RIG TAG',
            fields: [
              { label: 'SIGNED BY', value: 'DEVON HALE' },
              { label: 'CHECK TIME', value: '18:00' },
              { label: 'STATUS', value: 'SAFE' },
            ],
            note: 'The tag records the rig before the later encore movement.',
          },
        },
        {
          sceneObjectId: 'encore-override-cable',
          evidenceId: 'encore-manual-override-trace',
          hotspot: { left: '39%', top: '20%', width: '23%', height: '27%' },
          focus: { x: 0.5, y: 0.34, zoom: 2.25 },
          roomLabel: 'Lighting line · override cable',
          observe:
            'The manual override cable has been pulled beyond its marked safe line. Its path cuts across fresh paint laid after Devon’s inspection.',
          thought:
            'This trace sits on top of the inspected state. Somebody forced a later movement.',
          artifact: {
            kind: 'report',
            stamp: 'POST-CHECK TRACE',
            title: 'MANUAL OVERRIDE CABLE',
            fields: [
              { label: 'SAFE MARK', value: 'EXCEEDED' },
              { label: 'TRACE', value: 'OVER FRESH PAINT' },
              { label: 'TIMING', value: 'AFTER 18:00 CHECK' },
            ],
            note: 'The cable moved after Devon signed the original setup safe.',
          },
        },
        {
          sceneObjectId: 'encore-doubled-stage-mark',
          evidenceId: 'encore-doubled-stage-mark',
          hotspot: { left: '48%', top: '75%', width: '34%', height: '15%' },
          focus: { x: 0.65, y: 0.82, zoom: 2.3 },
          roomLabel: 'Stage floor · doubled glow-tape mark',
          observe:
            'A bright new strip of glow tape crosses the edge of Celeste’s signed rehearsal mark. The upper strip is clean while the older tape has collected stage dust.',
          thought:
            'The clean strip was added after the marked rehearsal position. Somebody moved where Celeste was meant to stand.',
          artifact: {
            kind: 'report',
            stamp: 'POST-CHECK TRACE',
            title: 'DOUBLED STAGE MARK',
            fields: [
              { label: 'OLD MARK', value: 'SIGNED / DUSTED' },
              { label: 'NEW MARK', value: 'CLEAN GLOW TAPE' },
              { label: 'TIMING', value: 'AFTER 18:00 CHECK' },
            ],
            note: 'The newer mark changes Celeste’s encore position.',
          },
        },
        {
          sceneObjectId: 'encore-counterweight-gap',
          evidenceId: 'encore-counterweight-gap',
          hotspot: { left: '61%', top: '5%', width: '34%', height: '25%' },
          focus: { x: 0.78, y: 0.17, zoom: 2.35 },
          roomLabel: 'Fly rail · empty counterweight slot',
          observe:
            'One eight-kilogram rail slot is empty. A sharp clean rectangle interrupts dust that settled after Devon completed the balance check.',
          thought:
            'The weight was present for the inspection and removed later. That would leave the lighting line unstable.',
          artifact: {
            kind: 'report',
            stamp: 'POST-CHECK TRACE',
            title: 'COUNTERWEIGHT GAP',
            fields: [
              { label: 'MISSING', value: '8 KG BLOCK' },
              { label: 'DUST EDGE', value: 'FRESH REMOVAL' },
              { label: 'TIMING', value: 'AFTER 18:00 CHECK' },
            ],
            note: 'The clean gap postdates Devon’s safe balance check.',
          },
        },
      ],
    },
    {
      sceneNodeId: 'encore-control-booth',
      eyebrow: 'Theatre investigation · Location 2 of 2',
      title: 'Follow the command into the booth',
      instructionTitle: 'Find who controlled the later movement',
      instructionText:
        'Fix the later command in time and read the two records needed for the layer test. The booth sight-line is optional supporting evidence.',
      sceneAccessibilityLabel:
        'Calder Theatre control booth with cue console, sight-line window and two comparison records to inspect',
      inspections: [
        {
          sceneObjectId: 'encore-cue-console',
          evidenceId: 'encore-cue-console-history',
          hotspot: { left: '1%', top: '58%', width: '38%', height: '32%' },
          focus: { x: 0.21, y: 0.72, zoom: 2.05 },
          roomLabel: 'Control desk · cue console history',
          observe:
            'The console records the LX-3 lowering movement at 20:47, long after Devon’s 18:00 inspection and during the final encore.',
          thought:
            'The court’s timeline must move from Devon’s check to this later command.',
          artifact: {
            kind: 'report',
            stamp: 'CONSOLE HISTORY',
            title: 'ENCORE CUE LOG',
            fields: [
              { label: 'COMMAND', value: 'LOWER LX-3' },
              { label: 'TIME', value: '20:47' },
              { label: 'PHASE', value: 'FINAL ENCORE' },
            ],
            note: 'The dangerous command occurred after the signed inspection.',
          },
        },
        {
          sceneObjectId: 'encore-booth-sight-line',
          evidenceId: 'encore-booth-sight-line',
          hotspot: { left: '0%', top: '4%', width: '62%', height: '42%' },
          focus: { x: 0.3, y: 0.25, zoom: 2 },
          roomLabel: 'Booth window · stage sight line',
          observe:
            'The operator can see the performance area clearly, but the access ladder sits behind a curtain edge and outside the booth’s view.',
          thought:
            'The person at the console could run the cue without seeing who placed the red tool.',
          artifact: {
            kind: 'report',
            stamp: 'SIGHT-LINE TEST',
            title: 'CONTROL BOOTH VIEW',
            fields: [
              { label: 'STAGE', value: 'VISIBLE' },
              { label: 'LIGHT PATH', value: 'VISIBLE' },
              { label: 'ACCESS LADDER', value: 'HIDDEN' },
            ],
            note: 'The tool’s ladder position was not visible from the console.',
          },
        },
        {
          sceneObjectId: 'encore-torn-cue-strip',
          evidenceId: 'encore-torn-cue-strip',
          hotspot: { left: '49%', top: '68%', width: '18%', height: '14%' },
          focus: { x: 0.58, y: 0.75, zoom: 2.35 },
          roomLabel: 'Booth floor · torn cue strip',
          observe:
            'A narrow paper strip carries the handwritten words “LOWER LX-3” and torn edges that match a gap in the prompt book.',
          thought:
            'This is half a command. I need to place it back into the show sequence.',
          artifact: {
            kind: 'report',
            stamp: 'TORN INSERT',
            title: 'REMOVED CUE STRIP',
            fields: [
              { label: 'TEXT', value: 'LOWER LX-3' },
              { label: 'HAND', value: 'STAGE-MANAGER NOTE' },
              { label: 'EDGE', value: 'TORN' },
            ],
            note: 'The strip needs the prompt-book page to establish its place.',
          },
        },
        {
          sceneObjectId: 'encore-prompt-book',
          evidenceId: 'encore-prompt-book-page',
          hotspot: { left: '43%', top: '49%', width: '33%', height: '17%' },
          focus: { x: 0.6, y: 0.58, zoom: 2.2 },
          roomLabel: 'Control shelf · prompt-book page',
          observe:
            'The numbered page jumps from cue 41 to cue 42. A torn channel between them matches the width and edge of the loose strip.',
          thought:
            'Aligning these layers will show whether the removed command belonged to the live encore sequence.',
          artifact: {
            kind: 'report',
            stamp: 'SHOW RECORD',
            title: 'PROMPT-BOOK PAGE',
            fields: [
              { label: 'VISIBLE CUES', value: '41 → 42' },
              { label: 'PAPER GAP', value: 'ONE INSERT' },
              { label: 'CONTROLLED BY', value: 'STAGE MANAGER' },
            ],
            note: 'Emergency cues are inserted and signed by the stage manager.',
          },
        },
        {
          sceneObjectId: 'encore-rehearsal-photo',
          evidenceId: 'encore-rehearsal-photo',
          hotspot: { left: '74%', top: '2%', width: '25%', height: '21%' },
          focus: { x: 0.86, y: 0.12, zoom: 2.25 },
          roomLabel: 'Photo board · signed rehearsal image',
          observe:
            'The rehearsal photograph fixes Celeste beside the signed downstage mark. The scenery edges make the camera angle reproducible.',
          thought:
            'If I align this with the current stage photograph, the fixed scenery can reveal whether the floor mark moved.',
          artifact: {
            kind: 'report',
            stamp: 'REHEARSAL RECORD',
            title: 'SIGNED BLOCKING PHOTO',
            fields: [
              { label: 'PERFORMER', value: 'CELESTE ARNO' },
              { label: 'MARK', value: 'DOWNSTAGE A' },
              { label: 'SIGNED BY', value: 'LEO ASH' },
            ],
            note: 'The scenery provides fixed alignment points.',
          },
        },
        {
          sceneObjectId: 'encore-current-stage-photo',
          evidenceId: 'encore-current-stage-photo',
          hotspot: { left: '60%', top: '35%', width: '31%', height: '20%' },
          focus: { x: 0.75, y: 0.45, zoom: 2.25 },
          roomLabel: 'Show monitor · current stage photograph',
          observe:
            'The encore still shows the same scenery and actor route, but Celeste’s glowing position sits closer to the unsafe light path.',
          thought:
            'The stage did not shift. The mark did. Aligning the photographs should measure that change.',
          artifact: {
            kind: 'report',
            stamp: 'ENCORE STILL',
            title: 'CURRENT STAGE PHOTO',
            fields: [
              { label: 'TIME', value: '20:46' },
              { label: 'SCENERY', value: 'UNCHANGED' },
              { label: 'GLOW MARK', value: 'SHIFTED INWARD' },
            ],
            note: 'The fixed set permits a direct photographic comparison.',
          },
        },
        {
          sceneObjectId: 'encore-signed-manifest',
          evidenceId: 'encore-signed-manifest',
          hotspot: { left: '65%', top: '69%', width: '32%', height: '28%' },
          focus: { x: 0.79, y: 0.82, zoom: 2.25 },
          roomLabel: 'Fly desk · signed weight manifest',
          observe:
            'The morning manifest lists every block on lighting line LX-3, including an eight-kilogram weight in rail position 6.',
          thought:
            'This is the inspected plan. I need to compare it with what was actually on the rail during the encore.',
          artifact: {
            kind: 'report',
            stamp: 'SIGNED MANIFEST',
            title: 'LX-3 WEIGHT PLAN',
            fields: [
              { label: 'POSITION 6', value: '8 KG' },
              { label: 'APPROVED', value: '10:15' },
              { label: 'AUTHORITY', value: 'ADRIAN CROSS' },
            ],
            note: 'The signed plan records the complete balanced rail.',
          },
        },
        {
          sceneObjectId: 'encore-current-rail-photo',
          evidenceId: 'encore-current-rail-photo',
          hotspot: { left: '66%', top: '20%', width: '33%', height: '23%' },
          focus: { x: 0.82, y: 0.31, zoom: 2.3 },
          roomLabel: 'Safety display · current rail photograph',
          observe:
            'The post-incident photograph labels the same rail positions, but position 6 contains only an empty locking pin.',
          thought:
            'Overlaying the manifest on this photograph will show exactly which planned weight disappeared.',
          artifact: {
            kind: 'report',
            stamp: 'POST-INCIDENT IMAGE',
            title: 'CURRENT WEIGHT RAIL',
            fields: [
              { label: 'LINE', value: 'LX-3' },
              { label: 'POSITION 6', value: 'EMPTY' },
              { label: 'LOCK', value: 'INTACT' },
            ],
            note: 'The rail image can be checked against the signed plan.',
          },
        },
      ],
    },
  ],
  puzzlePresentation: [
    {
      nodeId: 'encore-override-puzzle',
      title: 'Restore the removed encore cue',
      explanation:
        'The torn strip and numbered prompt-book page are two parts of one record. Put the strip back where its edge and cue order meet.',
      checkLabel: 'Check the restored cue',
      failureText:
        'The torn edge and cue numbers do not meet yet. Move the strip into the gap between cues 41 and 42.',
      successTitle: 'An override cue was inserted and removed',
      successText:
        'The restored record reads “LOWER LX-3 · OVERRIDE” between cues 41 and 42, proving the dangerous command belonged to the encore sequence.',
      instruction:
        'Use the four step controls to move the amber cue strip into the teal gap.',
      baseAssetId: 'encore-layer-prompt-book',
      overlayAssetId: 'encore-layer-cue-strip',
      resizeMode: 'cover',
      baseLabel: 'PROMPT-BOOK PAGE',
      overlayLabel: 'TORN CUE STRIP',
      canvasAccessibilityLabel:
        'Prompt-book page beneath a movable torn cue strip',
      dragLabel: 'MOVABLE CUE STRIP',
      targetLabel: 'CUES 41 / 42 GAP',
      controlHint:
        'Use each labelled step button to reach the snap point.',
      controlLabels: {
        left: 'Move left',
        up: 'Move up',
        down: 'Move down',
        right: 'Move right',
      },
      initialOffset: { x: -50, y: 30 },
      targetOffset: { x: 10, y: -10 },
      bounds: { minX: -60, maxX: 60, minY: -60, maxY: 60 },
      stepSize: 10,
      snapTolerance: 8,
      overlayOpacity: 0.78,
      alignedLabel: 'OVERRIDE CUE RESTORED',
      unmatchedLabel: 'CUE STRIP OUT OF SEQUENCE',
    },
    {
      nodeId: 'encore-moved-mark-puzzle',
      title: 'Compare rehearsal with the encore',
      explanation:
        'The scenery did not move between these photographs. Align its fixed edges and watch what happens to Celeste’s floor position.',
      checkLabel: 'Check the stage alignment',
      failureText:
        'The scenery and actor silhouette do not line up yet. Move the current image until the fixed parts match.',
      successTitle: 'Celeste’s stage mark was moved',
      successText:
        'Once the scenery overlaps, the old and new glow-tape marks remain separated. Somebody deliberately moved Celeste beneath the unsafe light.',
      instruction:
        'Use the four step controls to align the amber current-stage layer with the rehearsal image.',
      baseAssetId: 'encore-layer-rehearsal-photo',
      overlayAssetId: 'encore-layer-current-stage',
      resizeMode: 'cover',
      baseLabel: 'REHEARSAL PHOTO',
      overlayLabel: 'ENCORE PHOTO',
      canvasAccessibilityLabel:
        'Rehearsal stage photograph beneath a movable encore photograph',
      dragLabel: 'MOVABLE ENCORE PHOTO',
      targetLabel: 'MATCH FIXED SCENERY',
      controlHint:
        'Use each labelled step button to align the fixed scenery.',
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
      snapTolerance: 8,
      overlayOpacity: 0.72,
      alignedLabel: 'FIXED SCENERY ALIGNED · MARKS SEPARATED',
      unmatchedLabel: 'PHOTOGRAPHS NOT ALIGNED',
    },
    {
      nodeId: 'encore-counterweight-puzzle',
      title: 'Audit the LX-3 counterweights',
      explanation:
        'The manifest silhouette records the balanced rail. Place it over the current rail photograph to expose any missing block.',
      checkLabel: 'Check the rail audit',
      failureText:
        'The rail labels do not align yet. Match the numbered positions before comparing their contents.',
      successTitle: 'One eight-kilogram weight is missing',
      successText:
        'Every listed block overlaps except position 6. The signed manifest requires an eight-kilogram weight where the current rail is empty.',
      instruction:
        'Use the four step controls to align the amber manifest with the rail photograph.',
      baseAssetId: 'encore-layer-weight-rail',
      overlayAssetId: 'encore-layer-manifest',
      resizeMode: 'cover',
      baseLabel: 'CURRENT WEIGHT RAIL',
      overlayLabel: 'SIGNED MANIFEST',
      canvasAccessibilityLabel:
        'Current counterweight rail photograph beneath a movable signed manifest',
      dragLabel: 'MOVABLE MANIFEST',
      targetLabel: 'MATCH RAIL POSITIONS',
      controlHint:
        'Use each labelled step button to align the numbered rail positions.',
      controlLabels: {
        left: 'Move left',
        up: 'Move up',
        down: 'Move down',
        right: 'Move right',
      },
      initialOffset: { x: -30, y: -50 },
      targetOffset: { x: 20, y: 0 },
      bounds: { minX: -60, maxX: 60, minY: -60, maxY: 60 },
      stepSize: 10,
      snapTolerance: 8,
      overlayOpacity: 0.76,
      alignedLabel: 'POSITION 6 EMPTY · 8 KG MISSING',
      unmatchedLabel: 'MANIFEST AND RAIL NOT ALIGNED',
    },
  ],
  evidence: [
    {
      id: 'encore-incident-geometry',
      title: 'Incident geometry',
      summary: 'The fallen clamp shows the light’s path but cannot identify its operator.',
      imageAssetId: 'encore-evidence-clamp',
      provenance: 'Documented on the Calder Theatre main stage.',
      tags: ['stage', 'impact', 'geometry'],
      reliability: 'supported',
      admissibility: { status: 'admissible' },
    },
    {
      id: 'encore-red-tool',
      title: 'Devon’s red tool',
      summary: 'The tool is Devon’s, but the dust gap shows it was positioned recently.',
      imageAssetId: 'encore-evidence-tool',
      provenance: 'Recovered from the stage access ladder.',
      tags: ['tool', 'ladder', 'placement'],
      reliability: 'supported',
      admissibility: { status: 'admissible' },
    },
    {
      id: 'encore-safety-tag',
      title: '18:00 safety tag',
      summary: 'Devon signed the lighting rig safe at 18:00.',
      imageAssetId: 'encore-evidence-tag',
      provenance: 'Attached to the inspected lighting rail.',
      tags: ['inspection', 'time', 'safety'],
      reliability: 'verified',
      admissibility: { status: 'admissible' },
    },
    {
      id: 'encore-manual-override-trace',
      title: 'Manual override trace',
      summary: 'The cable crossed fresh paint after Devon’s signed inspection.',
      imageAssetId: 'encore-evidence-override-trace',
      provenance: 'Examined on the main-stage lighting line.',
      tags: ['override', 'time', 'physical-trace'],
      reliability: 'verified',
      admissibility: { status: 'admissible' },
    },
    {
      id: 'encore-cue-console-history',
      title: '20:47 cue history',
      summary: 'The console records the LX-3 lowering movement during the encore.',
      imageAssetId: 'encore-evidence-console',
      provenance: 'Recovered from the control-booth console.',
      tags: ['console', 'time', 'movement'],
      reliability: 'verified',
      admissibility: { status: 'admissible' },
    },
    {
      id: 'encore-booth-sight-line',
      title: 'Booth sight-line test',
      summary: 'The stage was visible from the booth, but the access ladder was not.',
      imageAssetId: 'encore-evidence-sight-line',
      provenance: 'Measured from the control-booth window.',
      tags: ['booth', 'visibility', 'tool'],
      reliability: 'supported',
      admissibility: { status: 'admissible' },
    },
    {
      id: 'encore-torn-cue-strip',
      title: 'Torn cue strip',
      summary: 'A removed paper insert reads “LOWER LX-3”.',
      imageAssetId: 'encore-evidence-cue-strip',
      provenance: 'Recovered from the control-booth floor.',
      tags: ['cue', 'paper', 'override'],
      reliability: 'supported',
      admissibility: { status: 'admissible' },
    },
    {
      id: 'encore-prompt-book-page',
      title: 'Prompt-book page',
      summary: 'A torn gap sits between numbered cues 41 and 42.',
      imageAssetId: 'encore-evidence-prompt-book',
      provenance: 'Recovered from the stage manager’s control shelf.',
      tags: ['prompt-book', 'cue', 'record'],
      reliability: 'supported',
      admissibility: { status: 'admissible' },
    },
    {
      id: 'encore-inserted-override-cue',
      title: 'Inserted override cue',
      summary: 'The restored strip orders “LOWER LX-3 · OVERRIDE” between cues 41 and 42.',
      imageAssetId: 'encore-evidence-inserted-cue',
      provenance: 'Reconstructed from the torn strip and prompt-book page.',
      tags: ['cue', 'override', 'contradiction'],
      reliability: 'verified',
      admissibility: { status: 'admissible' },
    },
    {
      id: 'encore-doubled-stage-mark',
      title: 'Doubled stage mark',
      summary:
        'A clean glow-tape strip was placed over Celeste’s older signed position after the inspection.',
      imageAssetId: 'encore-evidence-doubled-mark',
      provenance: 'Examined on the Calder Theatre main-stage floor.',
      tags: ['stage-mark', 'time', 'physical-trace'],
      reliability: 'verified',
      admissibility: { status: 'admissible' },
    },
    {
      id: 'encore-rehearsal-photo',
      title: 'Signed rehearsal photograph',
      summary:
        'The rehearsal image fixes Celeste beside the original signed floor mark.',
      imageAssetId: 'encore-evidence-rehearsal-photo',
      provenance: 'Recovered from the control-booth photograph board.',
      tags: ['rehearsal', 'photograph', 'stage-mark'],
      reliability: 'supported',
      admissibility: { status: 'admissible' },
    },
    {
      id: 'encore-current-stage-photo',
      title: 'Current stage photograph',
      summary:
        'The encore image preserves the scenery but places the glow mark closer to LX-3.',
      imageAssetId: 'encore-evidence-current-stage',
      provenance: 'Recovered from the 20:46 show monitor archive.',
      tags: ['encore', 'photograph', 'stage-mark'],
      reliability: 'supported',
      admissibility: { status: 'admissible' },
    },
    {
      id: 'encore-moved-stage-mark',
      title: 'Moved stage mark',
      summary:
        'Aligned photographs prove Celeste’s encore mark moved beneath the unsafe light.',
      imageAssetId: 'encore-evidence-moved-mark',
      provenance:
        'Reconstructed from the signed rehearsal and current-stage photographs.',
      tags: ['stage-mark', 'comparison', 'contradiction'],
      reliability: 'verified',
      admissibility: { status: 'admissible' },
    },
    {
      id: 'encore-counterweight-gap',
      title: 'Counterweight gap',
      summary:
        'A clean eight-kilogram gap appeared on the rail after Devon’s balance check.',
      imageAssetId: 'encore-evidence-weight-gap',
      provenance: 'Examined on the main-stage LX-3 fly rail.',
      tags: ['counterweight', 'time', 'physical-trace'],
      reliability: 'verified',
      admissibility: { status: 'admissible' },
    },
    {
      id: 'encore-signed-manifest',
      title: 'Signed weight manifest',
      summary:
        'The approved LX-3 plan lists an eight-kilogram block at rail position 6.',
      imageAssetId: 'encore-evidence-manifest',
      provenance: 'Recovered from the control-booth fly desk.',
      tags: ['manifest', 'counterweight', 'record'],
      reliability: 'verified',
      admissibility: { status: 'admissible' },
    },
    {
      id: 'encore-current-rail-photo',
      title: 'Current rail photograph',
      summary:
        'The post-incident LX-3 image shows position 6 empty behind an intact lock.',
      imageAssetId: 'encore-evidence-current-rail',
      provenance: 'Recovered from the control-booth safety display.',
      tags: ['photograph', 'counterweight', 'rail'],
      reliability: 'supported',
      admissibility: { status: 'admissible' },
    },
    {
      id: 'encore-missing-counterweight',
      title: 'Missing counterweight',
      summary:
        'The aligned manifest and rail prove the inspected eight-kilogram block was removed.',
      imageAssetId: 'encore-evidence-missing-weight',
      provenance:
        'Reconstructed from the signed manifest and current rail photograph.',
      tags: ['counterweight', 'comparison', 'contradiction'],
      reliability: 'verified',
      admissibility: { status: 'admissible' },
    },
  ],
  reasoning: {
    schemaVersion: 1,
    activeModules: ['evidence', 'board', 'courtroom', 'reconstruction'],
    evidenceItems: encoreReasoningPairs.map((pair) => pair.evidenceItem),
    observations: encoreReasoningPairs.map((pair) => pair.observation),
    conclusions: encoreReasoningConclusions,
    hypotheses: encoreReasoningHypotheses,
    board: {
      rendererId: 'spatialConnections',
      connectionSize: 3,
      requiredSourceLocationCount: 2,
      nodeIds: ['encore-strategy'],
      eyebrow: 'Cross-location evidence board',
      title: 'Connect the stage to the booth',
      instructionTitle: 'Build two three-part proof chains',
      instructionText:
        'Tap three findings to build a proof chain. Every valid claim must join physical evidence from the main stage to a record from the control booth.',
      progressLabel: 'COURT-READY CLAIMS',
      progressHint: 'Prove the timing and the mechanism.',
      readyLabel: 'Your two-part theory is ready.',
      selectionTitle: 'ARGUMENT THREAD',
      emptySelectionText:
        'Tap one finding from each location, then complete the three-part chain.',
      itemsTitle: 'STAGE AND BOOTH FINDINGS',
      conclusionsTitle: 'CONCLUSIONS YOU PROVED',
      conclusionKicker: 'COURTROOM CLAIM CREATED',
      connectLabel: 'Test this theory',
      courtActionLabel: 'Take your theory into court',
      incorrectTitle: 'That theory has a missing link',
      incorrectText:
        'These details may matter, but together they do not prove one complete claim. Remove an item and test a tighter connection.',
      alreadyConnectedText:
        'That conclusion is already on the board. Build the other part of your case.',
      selectionLimitText:
        'Keep the proof chain to three findings. Remove one before adding another.',
      completeTitle: 'The two rooms now tell one story',
      completeText:
        'One cross-location conclusion dates the later intervention. The other identifies its mechanism. Both are ready for court.',
    },
    courtroom: {
      rendererId: 'breakpointTrial',
      nodeIds: [
        'encore-ruth-testimony',
        'encore-mara-testimony',
        'encore-leo-testimony',
        'encore-adrian-testimony',
      ],
      eyebrow: 'Cross-examination · The Last Encore',
      instructionTitle: 'Strike the exact words that fail',
      instructionText:
        'Press the central claim, then tap the finding that breaks it. The court infers the logical relationship from the proof you chose.',
      contextTitle: 'Background statement',
      contextText:
        'This detail adds context, but it is not the claim your current proof was built to break. Keep moving through the testimony.',
      pressTitle: 'The witness has committed',
      pressText:
        'The claim is now precise enough to challenge. Build the logical link below.',
      completedTitle: 'Claim defeated',
      completedText:
        'The judge has accepted this argument. Continue to the next witness or rebuild the dangerous encore.',
      progressLabel: 'CLAIMS DEFEATED',
      progressHint: 'Use the conclusion that answers this exact witness.',
      progressCompleteText: 'This witness can no longer defend the claim.',
      builderLabel: 'BUILD YOUR OBJECTION',
      claimLabel: 'PRESSED CLAIM',
      proofLabel: 'YOUR FINDING',
      proofPlaceholder: 'Choose an observation or conclusion.',
      relationshipPlaceholder: 'CHOOSE THE LOGICAL LINK',
      itemsLabel: '1 · CHOOSE WHAT PROVES IT',
      relationshipsLabel: '2 · STATE WHY IT MATTERS',
      presentLabel: 'Present this argument',
      selectionLimitText:
        'Keep the objection focused on one finding. Remove it before choosing another.',
      pressRequiredTitle: 'Press the claim first',
      pressRequiredText:
        'Make the witness commit to the exact wording before you present your proof.',
      wrongRelationshipTitle: 'Right finding, wrong logic',
      wrongRelationshipText:
        'That finding matters, but this relationship does not explain how it attacks the pressed claim. Keep the finding and change the link.',
      wrongClaimTitle: 'Save that proof for the other witness',
      wrongClaimText:
        'That is a defensible finding, but it answers a different claim. No confidence lost.',
      irrelevantTitle: 'The argument does not connect',
      irrelevantText:
        'This finding does not attack the pressed claim. The judge needs a direct logical link.',
      repeatedIrrelevantText:
        'Repeating the same unsupported accusation weakens the judge’s confidence further.',
      incompleteTitle: 'Relevant, but not complete',
      strongTitle: 'Objection sustained',
      continueLabel: 'Continue this cross-examination',
      finishLabel: 'Continue with your proof',
      relationshipOptions: [
        {
          id: 'doesNotProve',
          label: 'DOES NOT PROVE',
          description:
            'The source cannot establish the conclusion the witness draws.',
        },
        {
          id: 'contradicts',
          label: 'CONTRADICTS',
          description: 'The finding makes the witness statement impossible.',
        },
        {
          id: 'happenedLater',
          label: 'HAPPENED LATER',
          description:
            'The timing puts the change after the condition the witness describes.',
        },
        {
          id: 'sourceUnreliable',
          label: 'SOURCE UNRELIABLE',
          description: 'The source was unable to establish what it claims.',
        },
      ],
      pressureProfiles: [
        {
          id: 'encore-ruth-pressure',
          nodeId: 'encore-ruth-testimony',
          witnessId: 'calder',
          states: {
            calm: {
              label: 'COMPOSED',
              reaction:
                'Ruth speaks from the inspection report as if the six o’clock snapshot settles the whole night.',
            },
            pressed: {
              label: 'RECHECKING',
              reaction:
                'She turns back through her notes. Her report records the safe starting state, not what happened later.',
            },
            cornered: {
              label: 'RECORD CORRECTED',
              reaction:
                'Ruth withdraws the assumption linking Devon’s check to the encore. The later intervention is now part of the court record.',
            },
          },
          reveal: {
            kicker: 'INDEPENDENT WITNESS SHIFT',
            title: 'The inspection no longer points to Devon',
            text:
              'Ruth is not protecting a culprit. Once your timing argument closes the gap, she corrects her evidence and accepts that the dangerous change happened after Devon left.',
          },
        },
        {
          id: 'encore-mara-pressure',
          nodeId: 'encore-mara-testimony',
          witnessId: 'venn',
          scenarioPackageIds: ['override-coverup'],
          states: {
            calm: {
              label: 'CONTROLLED',
              reaction:
                'Mara speaks like the stage manager still running the room: brief, certain and already moving past the warning.',
            },
            pressed: {
              label: 'DEFENSIVE',
              reaction:
                'Her hand closes over the prompt book. Denying the override now means denying a command written in her own system.',
            },
            cornered: {
              label: 'EXPOSED',
              reaction:
                'Mara stops blaming Devon. The restored cue has turned her attempt to protect the production into evidence against her.',
            },
          },
          reveal: {
            kicker: 'MOTIVE EXPOSED',
            title: 'She chose the show over the warning',
            text:
              'A cancelled encore would trigger a contract review and end Mara’s position. She forced the sold-out finale to continue, removed the unsafe cue from the record and redirected blame toward Devon.',
          },
        },
        {
          id: 'encore-leo-pressure',
          nodeId: 'encore-leo-testimony',
          witnessId: 'ash',
          scenarioPackageIds: ['moved-mark'],
          states: {
            calm: {
              label: 'PERFORMING',
              reaction:
                'Leo recites the blocking notes perfectly, keeping his own work on the glow tape outside the story.',
            },
            pressed: {
              label: 'RATTLED',
              reaction:
                'He admits resetting the mark himself. The rehearsal photograph is no longer someone else’s record—it is his reference point.',
            },
            cornered: {
              label: 'MASK OFF',
              reaction:
                'The photographs leave Leo alone with the moved mark. His careful rehearsal language collapses into a dangerous act of ambition.',
            },
          },
          reveal: {
            kicker: 'MOTIVE EXPOSED',
            title: 'He wanted Celeste out of the role',
            text:
              'Leo had been told the lead would become his only if Celeste withdrew. He moved her mark toward a known maintenance hazard to force her out, gambling with an impact he could not control.',
          },
        },
        {
          id: 'encore-adrian-pressure',
          nodeId: 'encore-adrian-testimony',
          witnessId: 'cross',
          scenarioPackageIds: ['counterweight-fraud'],
          states: {
            calm: {
              label: 'AUTHORITATIVE',
              reaction:
                'Adrian treats his signature as proof of safety and his control of the theatre as proof that nobody could question it.',
            },
            pressed: {
              label: 'HOSTILE',
              reaction:
                'He confirms the locked rail and his exclusive authority. Each answer narrows the missing weight back toward him.',
            },
            cornered: {
              label: 'CORNERED',
              reaction:
                'Adrian can no longer blame a technician for a discrepancy inside the system he alone approved and controlled.',
            },
          },
          reveal: {
            kicker: 'MOTIVE EXPOSED',
            title: 'A shutdown was worth more than the show',
            text:
              'The failing production trapped Adrian in an expensive contract. An insured safety shutdown released the theatre and shifted the loss, so he removed the weight and preserved an obsolete manifest to make Devon carry the blame.',
          },
        },
      ],
      rounds: [
        {
          nodeId: 'encore-ruth-testimony',
          rules: [
            {
              id: 'encore-override-ruth-reasoning-round',
              scenarioPackageIds: ['override-coverup'],
              requiredClaimIds: ['reasoning-encore-ruth-change'],
              successEffects: [
                {
                  type: 'exposeContradiction',
                  contradictionId: 'encore-post-inspection-change',
                },
                {
                  type: 'admitEvidence',
                  evidenceId: 'encore-manual-override-trace',
                },
              ],
              successNextNodeId: 'encore-mara-testimony',
            },
            {
              id: 'encore-mark-ruth-reasoning-round',
              scenarioPackageIds: ['moved-mark'],
              requiredClaimIds: ['reasoning-encore-ruth-change'],
              successEffects: [
                {
                  type: 'exposeContradiction',
                  contradictionId: 'encore-moved-mark-post-inspection-change',
                },
                {
                  type: 'admitEvidence',
                  evidenceId: 'encore-doubled-stage-mark',
                },
              ],
              successNextNodeId: 'encore-leo-testimony',
            },
            {
              id: 'encore-weight-ruth-reasoning-round',
              scenarioPackageIds: ['counterweight-fraud'],
              requiredClaimIds: ['reasoning-encore-ruth-change'],
              successEffects: [
                {
                  type: 'exposeContradiction',
                  contradictionId: 'encore-counterweight-post-inspection-change',
                },
                {
                  type: 'admitEvidence',
                  evidenceId: 'encore-counterweight-gap',
                },
              ],
              successNextNodeId: 'encore-adrian-testimony',
            },
          ],
        },
        {
          nodeId: 'encore-mara-testimony',
          scenarioPackageIds: ['override-coverup'],
          rules: [
            {
              id: 'encore-mara-reasoning-round',
              scenarioPackageIds: ['override-coverup'],
              requiredClaimIds: ['reasoning-encore-mara-override'],
              successEffects: [
                {
                  type: 'exposeContradiction',
                  contradictionId: 'encore-inserted-override-contradiction',
                },
                {
                  type: 'admitEvidence',
                  evidenceId: 'encore-inserted-override-cue',
                },
              ],
              successNextNodeId: 'encore-reconstruction',
            },
          ],
        },
        {
          nodeId: 'encore-leo-testimony',
          scenarioPackageIds: ['moved-mark'],
          rules: [
            {
              id: 'encore-leo-reasoning-round',
              scenarioPackageIds: ['moved-mark'],
              requiredClaimIds: ['reasoning-encore-leo-mark'],
              successEffects: [
                {
                  type: 'exposeContradiction',
                  contradictionId: 'encore-moved-mark-contradiction',
                },
                {
                  type: 'admitEvidence',
                  evidenceId: 'encore-moved-stage-mark',
                },
              ],
              successNextNodeId: 'encore-reconstruction',
            },
          ],
        },
        {
          nodeId: 'encore-adrian-testimony',
          scenarioPackageIds: ['counterweight-fraud'],
          rules: [
            {
              id: 'encore-adrian-reasoning-round',
              scenarioPackageIds: ['counterweight-fraud'],
              requiredClaimIds: ['reasoning-encore-adrian-rail'],
              successEffects: [
                {
                  type: 'exposeContradiction',
                  contradictionId: 'encore-missing-counterweight-contradiction',
                },
                {
                  type: 'admitEvidence',
                  evidenceId: 'encore-missing-counterweight',
                },
              ],
              successNextNodeId: 'encore-reconstruction',
            },
          ],
        },
      ],
    },
    responses: [
      {
        id: 'response-encore-override-ruth-pressed',
        text:
          'The cable trace is later than the check, but connect it to Devon’s signed starting state to close the timing gap.',
        nextClaimState: 'pressed',
      },
      {
        id: 'response-encore-override-ruth-cornered',
        text:
          'The signed tag fixes the safe starting state; the later cable trace proves somebody changed it afterwards.',
        nextClaimState: 'cornered',
      },
      {
        id: 'response-encore-mark-ruth-pressed',
        text:
          'The doubled mark suggests a change, but the signed safety tag is needed to prove when it happened.',
        nextClaimState: 'pressed',
      },
      {
        id: 'response-encore-mark-ruth-cornered',
        text:
          'The clean tape crosses the inspected mark. Celeste’s position changed after Devon signed the stage safe.',
        nextClaimState: 'cornered',
      },
      {
        id: 'response-encore-weight-ruth-pressed',
        text:
          'The clean gap shows a missing weight, but Devon’s tag is needed to place the removal after his check.',
        nextClaimState: 'pressed',
      },
      {
        id: 'response-encore-weight-ruth-cornered',
        text:
          'Devon signed a balanced rail. The clean gap proves the eight-kilogram block was removed later.',
        nextClaimState: 'cornered',
      },
      {
        id: 'response-encore-mara-pressed',
        text:
          'The console remembers an LX-3 command, but that record alone does not place Mara’s override inside the live cue order.',
        nextClaimState: 'pressed',
      },
      {
        id: 'response-encore-mara-cornered',
        text:
          'The restored strip places Mara’s handwritten LX-3 override inside the encore sequence that ran at 20:47.',
        nextClaimState: 'cornered',
      },
      {
        id: 'response-encore-leo-pressed',
        text:
          'The current photograph shows the final mark, but it cannot prove movement without the rehearsal position.',
        nextClaimState: 'pressed',
      },
      {
        id: 'response-encore-leo-cornered',
        text:
          'With the scenery aligned, the photographs hold everything still except the mark Leo reset.',
        nextClaimState: 'cornered',
      },
      {
        id: 'response-encore-adrian-pressed',
        text:
          'The current photograph shows an empty slot, but Adrian’s signed plan is needed to prove what should be there.',
        nextClaimState: 'pressed',
      },
      {
        id: 'response-encore-adrian-cornered',
        text:
          'Adrian’s manifest requires eight kilograms at position 6. His locked rail was found empty there.',
        nextClaimState: 'cornered',
      },
    ],
    claims: [
      {
        id: 'reasoning-encore-ruth-change',
        statementId: 'encore-ruth-no-change-claim',
        textByState: {
          calm:
            'Nothing about the stage setup changed between Devon’s inspection and the encore.',
          pressed:
            'No cable, floor mark or counterweight changed anywhere between 18:00 and 20:47.',
          cornered:
            'The physical evidence proves the dangerous change happened after Devon’s safe inspection.',
        },
        breakpoint: {
          phaseLabel: 'PROSECUTION FOUNDATION',
          openingLine: 'Devon signed it safe. Nothing changed after that.',
          exhibit: {
            title: 'STAGE CHANGE WINDOW',
            left: { label: 'SAFE INSPECTION', value: '18:00' },
            right: { label: 'FATAL ENCORE', value: '20:47' },
            target: { icon: '?', label: 'LATER INTERVENTION' },
            caption: 'Tap the missing event between safe and fatal.',
          },
          sceneAccessibilityLabel: 'The main stage behind Ruth Calder',
          leftNode: { icon: '18:00', label: 'RIG SAFE' },
          linkLabel: 'UNCHANGED UNTIL',
          rightNode: { icon: '20:47', label: 'ACCIDENT' },
          impactTitle: 'DEVON’S TIMELINE BREAKS',
          impactLine: 'The dangerous change happened after his check.',
          nextLabel: 'Face the prosecution’s next witness',
          backdropAssetId: 'encore-scene-stage',
        },
        acceptedArguments: [
          {
            id: 'argument-encore-override-trace-incomplete',
            itemIds: ['observation-encore-manual-override-trace'],
            evidenceIds: ['encore-manual-override-trace'],
            relationship: 'happenedLater',
            strength: 'incomplete',
            responseId: 'response-encore-override-ruth-pressed',
            scenarioPackageIds: ['override-coverup'],
          },
          {
            id: 'argument-encore-override-after-check',
            itemIds: ['conclusion-encore-override-after-check'],
            evidenceIds: [
              'encore-safety-tag',
              'encore-manual-override-trace',
              'encore-cue-console-history',
            ],
            relationship: 'happenedLater',
            strength: 'strong',
            responseId: 'response-encore-override-ruth-cornered',
            scenarioPackageIds: ['override-coverup'],
          },
          {
            id: 'argument-encore-mark-trace-incomplete',
            itemIds: ['observation-encore-doubled-stage-mark'],
            evidenceIds: ['encore-doubled-stage-mark'],
            relationship: 'happenedLater',
            strength: 'incomplete',
            responseId: 'response-encore-mark-ruth-pressed',
            scenarioPackageIds: ['moved-mark'],
          },
          {
            id: 'argument-encore-mark-after-check',
            itemIds: ['conclusion-encore-mark-after-check'],
            evidenceIds: [
              'encore-safety-tag',
              'encore-doubled-stage-mark',
              'encore-current-stage-photo',
            ],
            relationship: 'happenedLater',
            strength: 'strong',
            responseId: 'response-encore-mark-ruth-cornered',
            scenarioPackageIds: ['moved-mark'],
          },
          {
            id: 'argument-encore-weight-gap-incomplete',
            itemIds: ['observation-encore-counterweight-gap'],
            evidenceIds: ['encore-counterweight-gap'],
            relationship: 'happenedLater',
            strength: 'incomplete',
            responseId: 'response-encore-weight-ruth-pressed',
            scenarioPackageIds: ['counterweight-fraud'],
          },
          {
            id: 'argument-encore-weight-after-check',
            itemIds: ['conclusion-encore-weight-after-check'],
            evidenceIds: [
              'encore-safety-tag',
              'encore-counterweight-gap',
              'encore-current-rail-photo',
            ],
            relationship: 'happenedLater',
            strength: 'strong',
            responseId: 'response-encore-weight-ruth-cornered',
            scenarioPackageIds: ['counterweight-fraud'],
          },
        ],
      },
      {
        id: 'reasoning-encore-mara-override',
        scenarioPackageIds: ['override-coverup'],
        statementId: 'encore-mara-override-claim',
        textByState: {
          calm: 'I never issued a manual override after that warning.',
          pressed:
            'No LX-3 override written by me entered the live encore sequence.',
          cornered:
            'My handwritten LX-3 command was restored inside the sequence that ran at 20:47.',
        },
        breakpoint: {
          phaseLabel: 'CULPRIT COUNTERATTACK',
          openingLine: 'I warned them. I never sent an override.',
          exhibit: {
            title: 'LIVE CUE HISTORY',
            left: { label: 'MARA’S WARNING', value: 'NO MOVEMENT' },
            right: { label: '20:47 CONSOLE', value: 'LX-3 OVERRIDE' },
            target: { icon: 'LX3', label: 'COMMAND STILL RAN' },
            caption: 'Tap the command her warning cannot explain.',
          },
          sceneAccessibilityLabel: 'The theatre control booth behind Mara Venn',
          leftNode: { icon: 'WARN', label: 'WARNING ISSUED' },
          linkLabel: 'NO OVERRIDE',
          rightNode: { icon: '20:47', label: 'ENCORE SEQUENCE' },
          impactTitle: 'THE LIVE COMMAND SURFACES',
          impactLine: 'Her LX-3 override ran inside the fatal encore.',
          nextLabel: 'Rebuild the encore',
          backdropAssetId: 'encore-scene-booth',
        },
        acceptedArguments: [
          {
            id: 'argument-encore-console-history-incomplete',
            itemIds: ['observation-encore-cue-console-history'],
            evidenceIds: ['encore-cue-console-history'],
            relationship: 'contradicts',
            strength: 'incomplete',
            responseId: 'response-encore-mara-pressed',
            scenarioPackageIds: ['override-coverup'],
          },
          {
            id: 'argument-encore-live-override-cue',
            itemIds: ['conclusion-encore-override-live-cue'],
            evidenceIds: [
              'encore-manual-override-trace',
              'encore-torn-cue-strip',
              'encore-cue-console-history',
            ],
            relationship: 'contradicts',
            strength: 'strong',
            responseId: 'response-encore-mara-cornered',
            scenarioPackageIds: ['override-coverup'],
          },
        ],
      },
      {
        id: 'reasoning-encore-leo-mark',
        scenarioPackageIds: ['moved-mark'],
        statementId: 'encore-leo-mark-claim',
        textByState: {
          calm: 'Celeste’s final position mark never moved.',
          pressed:
            'I reset the glow tape before the house opened and copied its rehearsal position exactly.',
          cornered:
            'The aligned photographs prove the mark I reset moved inward toward LX-3.',
        },
        breakpoint: {
          phaseLabel: 'CULPRIT COUNTERATTACK',
          openingLine: 'I copied the rehearsal mark exactly.',
          exhibit: {
            title: 'ALIGNED STAGE PHOTOS',
            left: { label: 'REHEARSAL', value: 'MARK OUTSIDE' },
            right: { label: 'FINAL SETUP', value: 'MARK INWARD' },
            target: { icon: '↔', label: 'POSITION SHIFT' },
            caption: 'Tap the only object that moved.',
          },
          sceneAccessibilityLabel: 'The changed stage mark behind Leo March',
          leftNode: { icon: 'OLD', label: 'REHEARSAL MARK' },
          linkLabel: 'EXACT COPY',
          rightNode: { icon: 'NEW', label: 'FINAL MARK' },
          impactTitle: 'THE MARK MOVED',
          impactLine: 'The aligned scenery leaves only the position mark displaced.',
          nextLabel: 'Rebuild the encore',
          backdropAssetId: 'encore-layer-current-stage',
        },
        acceptedArguments: [
          {
            id: 'argument-encore-current-mark-incomplete',
            itemIds: ['observation-encore-current-stage-photo'],
            evidenceIds: ['encore-current-stage-photo'],
            relationship: 'contradicts',
            strength: 'incomplete',
            responseId: 'response-encore-leo-pressed',
            scenarioPackageIds: ['moved-mark'],
          },
          {
            id: 'argument-encore-mark-photo-shift',
            itemIds: ['conclusion-encore-mark-photo-shift'],
            evidenceIds: [
              'encore-doubled-stage-mark',
              'encore-rehearsal-photo',
              'encore-current-stage-photo',
            ],
            relationship: 'contradicts',
            strength: 'strong',
            responseId: 'response-encore-leo-cornered',
            scenarioPackageIds: ['moved-mark'],
          },
        ],
      },
      {
        id: 'reasoning-encore-adrian-rail',
        scenarioPackageIds: ['counterweight-fraud'],
        statementId: 'encore-adrian-curtain-claim',
        textByState: {
          calm: 'The fly system still matched my signed manifest at curtain-up.',
          pressed:
            'Rail position 6 still held the eight kilograms listed on the manifest I approved.',
          cornered:
            'My manifest requires eight kilograms where the locked rail photograph shows an empty slot.',
        },
        breakpoint: {
          phaseLabel: 'CULPRIT COUNTERATTACK',
          openingLine: 'The live rail still matched my signed manifest.',
          exhibit: {
            title: 'POSITION 6 AUDIT',
            left: { label: 'SIGNED MANIFEST', value: '8 KG REQUIRED' },
            right: { label: 'LOCKED RAIL', value: 'POSITION EMPTY' },
            target: { icon: 'P6', label: 'WEIGHT MISSING' },
            caption: 'Tap the manifest mismatch.',
          },
          sceneAccessibilityLabel: 'The theatre fly rail behind Adrian Cross',
          leftNode: { icon: 'PLAN', label: 'SIGNED MANIFEST' },
          linkLabel: 'STILL MATCHED',
          rightNode: { icon: 'P6', label: 'LIVE RAIL' },
          impactTitle: 'POSITION 6 IS EMPTY',
          impactLine: 'The manifest demands eight kilograms where the rail shows nothing.',
          nextLabel: 'Rebuild the encore',
          backdropAssetId: 'encore-layer-weight-rail',
        },
        acceptedArguments: [
          {
            id: 'argument-encore-current-rail-incomplete',
            itemIds: ['observation-encore-current-rail-photo'],
            evidenceIds: ['encore-current-rail-photo'],
            relationship: 'contradicts',
            strength: 'incomplete',
            responseId: 'response-encore-adrian-pressed',
            scenarioPackageIds: ['counterweight-fraud'],
          },
          {
            id: 'argument-encore-manifest-mismatch',
            itemIds: ['conclusion-encore-weight-manifest-mismatch'],
            evidenceIds: [
              'encore-counterweight-gap',
              'encore-signed-manifest',
              'encore-current-rail-photo',
            ],
            relationship: 'contradicts',
            strength: 'strong',
            responseId: 'response-encore-adrian-cornered',
            scenarioPackageIds: ['counterweight-fraud'],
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
      id: 'last-encore-reconstruction',
      rendererId: 'liveSimulation',
      nodeIds: ['encore-reconstruction'],
      simulation: {
        sceneAssetIdByScenario: {
          'override-coverup': 'encore-scene-stage',
          'moved-mark': 'encore-layer-current-stage',
          'counterweight-fraud': 'encore-layer-weight-rail',
        },
        sceneAccessibilityLabel: 'The Harrington Theatre stage with five interactive reconstruction points',
        boardTitle: 'Rebuild the fatal encore',
        boardInstruction: 'Place the five actions into the theatre scene, then run the model to see whether the accident can happen as you claim.',
        piecesLabel: 'ACTIONS RECOVERED FROM BOTH LOCATIONS',
        runLabel: 'Run the final encore',
        runningLabel: 'THEATRE MODEL RUNNING…',
        readyLabel: 'STAGE MODEL READY',
        successTitle: 'The fatal chain holds',
        failureTitle: 'The theatre model breaks',
        proofTitle: 'Prove every link in the accident',
        proofInstruction: 'Tap a point in the theatre model, then lock the findings that prove that part of the chain.',
        proofReadoutLabel: 'CAUSAL PROOF STATUS',
        chooseProofTargetText: 'Tap one action inside the theatre model to begin locking proof.',
        proofPiecesLabel: 'FINDINGS FROM STAGE + CONTROL BOOTH',
        runProofLabel: 'Run the proven encore',
      },
      presentation: {
        eyebrow: 'Final theory · The Last Encore',
        title: 'Build the complete defence',
        explanationTitle: 'You make the closing argument',
        explanation:
          'Build five linked claims: when the stage was safe, what changed, how LX-3 became dangerous, who controlled it and why Devon’s tool misleads.',
        sequenceKicker: 'STEP 1 · REBUILD THE CAUSAL CHAIN',
        sequenceTitle: 'Order the five parts of your theory',
        sequenceInstruction:
          'Tap a claim card, then tap WHEN, WHAT, HOW, WHO or FRAME to place it.',
        sequenceProgressLabel: 'THEORY POSITIONS FILLED',
        selectedEventLabel: 'CLAIM IN HAND',
        selectedEventHint:
          'Now tap a position. Tap a placed claim to move it again.',
        eventCardsLabel: 'SHUFFLED CLAIM CARDS',
        checkSequenceLabel: 'Test this causal chain',
        sequenceIncompleteTitle: 'The argument still jumps',
        sequenceIncompleteText:
          '{correct} of {total} claims answer the right question. Reconsider when the intervention occurred and which claim identifies its controller.',
        sequenceCompleteTitle: 'The causal chain holds',
        sequenceCompleteText:
          'You can now explain the case without a missing step. The court still needs proof attached to the claims you are asking it to accept.',
        evidenceKicker: 'STEP 2 · PROVE EACH CLAIM',
        evidenceTitle: 'Attach your own findings',
        evidenceInstruction:
          'Focus a claim, then tap every observation or conclusion required to prove that moment.',
        focusedEventLabel: 'CLAIM YOU ARE PROVING',
        chooseEventTitle: 'Choose a claim first',
        chooseEventText:
          'Tap one claim in your causal chain before selecting proof from the evidence board.',
        proofCardsLabel: 'YOUR OBSERVATIONS AND CONCLUSIONS',
        proofProgressLabel: 'CLAIMS WITH ATTACHED PROOF',
        minimumProofText:
          'Attach at least one finding before filing. Unsupported claims can still cost Devon the case.',
        submitLabel: 'File this reconstruction',
        submittedTitle: 'Your closing theory is on the record',
        submittedText:
          'Your chain is locked. The judge will decide whether you exposed the cover-up, won an acquittal, created doubt or left Devon exposed.',
        submittedKicker: 'CLOSING ARGUMENT FILED',
        submittedSummaryTitle: 'The court has your chain',
        submittedSummaryText:
          'Correctly placed claims explain your theory. Valid evidence links decide how much of it the judge can safely accept.',
        verdictActionLabel: 'Hear Devon’s verdict',
      },
      slots: [
        { id: 'encore-theory-when', label: 'WHEN · Establish the safe starting state', simulationIcon: '18:00', simulationLabel: 'SAFE STATE' },
        { id: 'encore-theory-what', label: 'WHAT · Identify the later intervention', simulationIcon: 'Δ', simulationLabel: 'THE CHANGE' },
        { id: 'encore-theory-how', label: 'HOW · Explain the dangerous mechanism', simulationIcon: 'CUE', simulationLabel: 'IMPACT CHAIN' },
        { id: 'encore-theory-who', label: 'WHO · Connect the culprit to control', simulationIcon: 'WHO', simulationLabel: 'CONTROL' },
        { id: 'encore-theory-frame', label: 'FRAME · Answer the evidence against Devon', simulationIcon: 'TOOL', simulationLabel: 'FALSE TRAIL' },
      ],
      eventCards: [
        {
          id: 'event-encore-override-safe-check',
          label: 'Devon’s signed tag records LX-3 safe at 18:00',
          simulationIcon: '18',
          simulationLabel: 'RIG SAFE AT 18:00',
          correctSlotId: 'encore-theory-when',
          scenarioPackageIds: ['override-coverup'],
        },
        {
          id: 'event-encore-override-later-change',
          label: 'An override cable crossed fresh paint after Devon’s check',
          simulationIcon: 'CBL',
          simulationLabel: 'CABLE MOVED LATER',
          correctSlotId: 'encore-theory-what',
          scenarioPackageIds: ['override-coverup'],
        },
        {
          id: 'event-encore-override-live-cue',
          label: 'The restored override entered the live sequence that lowered LX-3 at 20:47',
          simulationIcon: 'LX3',
          simulationLabel: 'OVERRIDE LOWERED LX-3',
          correctSlotId: 'encore-theory-how',
          scenarioPackageIds: ['override-coverup'],
        },
        {
          id: 'event-encore-override-mara-control',
          label: 'Mara controlled the prompt book containing the handwritten override',
          simulationIcon: 'M',
          simulationLabel: 'MARA CONTROLLED CUE',
          correctSlotId: 'encore-theory-who',
          scenarioPackageIds: ['override-coverup'],
        },
        {
          id: 'event-encore-override-tool-frame',
          label: 'A recently placed tool redirected suspicion toward Devon without identifying its handler',
          simulationIcon: 'TL',
          simulationLabel: 'TOOL PLANTED LATER',
          correctSlotId: 'encore-theory-frame',
          scenarioPackageIds: ['override-coverup'],
        },
        {
          id: 'event-encore-mark-safe-check',
          label: 'Devon’s signed tag records the lighting rig safe at 18:00',
          simulationIcon: '18',
          simulationLabel: 'RIG SAFE AT 18:00',
          correctSlotId: 'encore-theory-when',
          scenarioPackageIds: ['moved-mark'],
        },
        {
          id: 'event-encore-mark-later-change',
          label: 'Clean glow tape moved Celeste’s position after Devon’s check',
          simulationIcon: 'TAPE',
          simulationLabel: 'MARK MOVED LATER',
          correctSlotId: 'encore-theory-what',
          scenarioPackageIds: ['moved-mark'],
        },
        {
          id: 'event-encore-mark-impact-path',
          label: 'The shifted mark placed Celeste inward as LX-3 lowered at 20:47',
          simulationIcon: 'LX3',
          simulationLabel: 'SHIFT CREATED IMPACT',
          correctSlotId: 'encore-theory-how',
          scenarioPackageIds: ['moved-mark'],
        },
        {
          id: 'event-encore-mark-leo-control',
          label: 'Leo admitted that he personally reset the glow tape before the house opened',
          simulationIcon: 'L',
          simulationLabel: 'LEO RESET THE MARK',
          correctSlotId: 'encore-theory-who',
          scenarioPackageIds: ['moved-mark'],
        },
        {
          id: 'event-encore-mark-tool-frame',
          label: 'A recently placed tool suggested Devon while failing to explain the moved position',
          simulationIcon: 'TL',
          simulationLabel: 'TOOL MISLED THE COURT',
          correctSlotId: 'encore-theory-frame',
          scenarioPackageIds: ['moved-mark'],
        },
        {
          id: 'event-encore-weight-safe-check',
          label: 'Devon’s signed tag records the LX-3 rail balanced at 18:00',
          simulationIcon: '18',
          simulationLabel: 'RAIL SAFE AT 18:00',
          correctSlotId: 'encore-theory-when',
          scenarioPackageIds: ['counterweight-fraud'],
        },
        {
          id: 'event-encore-weight-later-change',
          label: 'The eight-kilogram block was removed after Devon’s balance check',
          simulationIcon: '8KG',
          simulationLabel: 'WEIGHT REMOVED LATER',
          correctSlotId: 'encore-theory-what',
          scenarioPackageIds: ['counterweight-fraud'],
        },
        {
          id: 'event-encore-weight-unstable-cue',
          label: 'LX-3 lowered at 20:47 with its required rail position empty',
          simulationIcon: 'LX3',
          simulationLabel: 'EMPTY RAIL DESTABILIZED LX-3',
          correctSlotId: 'encore-theory-how',
          scenarioPackageIds: ['counterweight-fraud'],
        },
        {
          id: 'event-encore-weight-adrian-control',
          label: 'Adrian approved the weight plan and controlled the locked rail system',
          simulationIcon: 'A',
          simulationLabel: 'ADRIAN CONTROLLED RAIL',
          correctSlotId: 'encore-theory-who',
          scenarioPackageIds: ['counterweight-fraud'],
        },
        {
          id: 'event-encore-weight-tool-frame',
          label: 'Devon’s recently placed tool could not remove a block from the locked rail',
          simulationIcon: 'TL',
          simulationLabel: 'TOOL CANNOT EXPLAIN RAIL',
          correctSlotId: 'encore-theory-frame',
          scenarioPackageIds: ['counterweight-fraud'],
        },
      ],
      evidenceLinks: [
        {
          id: 'proof-encore-override-safe-check',
          eventCardId: 'event-encore-override-safe-check',
          itemIds: ['observation-encore-safety-tag'],
          scenarioPackageIds: ['override-coverup'],
        },
        {
          id: 'proof-encore-override-later-change',
          eventCardId: 'event-encore-override-later-change',
          itemIds: ['conclusion-encore-override-after-check'],
          scenarioPackageIds: ['override-coverup'],
        },
        {
          id: 'proof-encore-override-live-cue',
          eventCardId: 'event-encore-override-live-cue',
          itemIds: ['conclusion-encore-override-live-cue'],
          scenarioPackageIds: ['override-coverup'],
        },
        {
          id: 'proof-encore-override-mara-control',
          eventCardId: 'event-encore-override-mara-control',
          itemIds: [
            'observation-encore-torn-cue-strip',
            'observation-encore-prompt-book-page',
          ],
          scenarioPackageIds: ['override-coverup'],
        },
        {
          id: 'proof-encore-override-tool-frame',
          eventCardId: 'event-encore-override-tool-frame',
          itemIds: [
            'observation-encore-red-tool',
            'observation-encore-booth-sight-line',
          ],
          scenarioPackageIds: ['override-coverup'],
        },
        {
          id: 'proof-encore-mark-safe-check',
          eventCardId: 'event-encore-mark-safe-check',
          itemIds: ['observation-encore-safety-tag'],
          scenarioPackageIds: ['moved-mark'],
        },
        {
          id: 'proof-encore-mark-later-change',
          eventCardId: 'event-encore-mark-later-change',
          itemIds: ['conclusion-encore-mark-after-check'],
          scenarioPackageIds: ['moved-mark'],
        },
        {
          id: 'proof-encore-mark-impact-path',
          eventCardId: 'event-encore-mark-impact-path',
          itemIds: [
            'conclusion-encore-mark-photo-shift',
            'observation-encore-cue-console-history',
          ],
          scenarioPackageIds: ['moved-mark'],
        },
        {
          id: 'proof-encore-mark-leo-control',
          eventCardId: 'event-encore-mark-leo-control',
          itemIds: ['observation-encore-doubled-stage-mark'],
          scenarioPackageIds: ['moved-mark'],
        },
        {
          id: 'proof-encore-mark-tool-frame',
          eventCardId: 'event-encore-mark-tool-frame',
          itemIds: [
            'observation-encore-red-tool',
            'observation-encore-booth-sight-line',
          ],
          scenarioPackageIds: ['moved-mark'],
        },
        {
          id: 'proof-encore-weight-safe-check',
          eventCardId: 'event-encore-weight-safe-check',
          itemIds: ['observation-encore-safety-tag'],
          scenarioPackageIds: ['counterweight-fraud'],
        },
        {
          id: 'proof-encore-weight-later-change',
          eventCardId: 'event-encore-weight-later-change',
          itemIds: ['conclusion-encore-weight-after-check'],
          scenarioPackageIds: ['counterweight-fraud'],
        },
        {
          id: 'proof-encore-weight-unstable-cue',
          eventCardId: 'event-encore-weight-unstable-cue',
          itemIds: [
            'conclusion-encore-weight-manifest-mismatch',
            'observation-encore-cue-console-history',
          ],
          scenarioPackageIds: ['counterweight-fraud'],
        },
        {
          id: 'proof-encore-weight-adrian-control',
          eventCardId: 'event-encore-weight-adrian-control',
          itemIds: [
            'observation-encore-signed-manifest',
            'observation-encore-current-rail-photo',
          ],
          scenarioPackageIds: ['counterweight-fraud'],
        },
        {
          id: 'proof-encore-weight-tool-frame',
          eventCardId: 'event-encore-weight-tool-frame',
          itemIds: [
            'observation-encore-red-tool',
            'observation-encore-booth-sight-line',
          ],
          scenarioPackageIds: ['counterweight-fraud'],
        },
      ],
      outcomeRules: [
        {
          id: 'reasoning-encore-override-master',
          outcomeId: 'encore-override-master',
          scenarioPackageIds: ['override-coverup'],
          requiredEventCardIds: [
            'event-encore-override-safe-check',
            'event-encore-override-later-change',
            'event-encore-override-live-cue',
            'event-encore-override-mara-control',
            'event-encore-override-tool-frame',
          ],
          requiredEvidenceLinkIds: [
            'proof-encore-override-safe-check',
            'proof-encore-override-later-change',
            'proof-encore-override-live-cue',
            'proof-encore-override-mara-control',
            'proof-encore-override-tool-frame',
          ],
        },
        {
          id: 'reasoning-encore-override-acquittal',
          outcomeId: 'encore-override-acquittal',
          scenarioPackageIds: ['override-coverup'],
          requiredEventCardIds: [
            'event-encore-override-safe-check',
            'event-encore-override-later-change',
            'event-encore-override-live-cue',
            'event-encore-override-mara-control',
            'event-encore-override-tool-frame',
          ],
          requiredEvidenceLinkIds: [
            'proof-encore-override-safe-check',
            'proof-encore-override-later-change',
            'proof-encore-override-live-cue',
            'proof-encore-override-mara-control',
          ],
        },
        {
          id: 'reasoning-encore-override-mistrial',
          outcomeId: 'encore-override-mistrial',
          scenarioPackageIds: ['override-coverup'],
          requiredEventCardIds: [
            'event-encore-override-safe-check',
            'event-encore-override-later-change',
            'event-encore-override-live-cue',
            'event-encore-override-mara-control',
            'event-encore-override-tool-frame',
          ],
          requiredEvidenceLinkIds: [
            'proof-encore-override-later-change',
            'proof-encore-override-live-cue',
          ],
        },
        {
          id: 'reasoning-encore-mark-master',
          outcomeId: 'encore-mark-master',
          scenarioPackageIds: ['moved-mark'],
          requiredEventCardIds: [
            'event-encore-mark-safe-check',
            'event-encore-mark-later-change',
            'event-encore-mark-impact-path',
            'event-encore-mark-leo-control',
            'event-encore-mark-tool-frame',
          ],
          requiredEvidenceLinkIds: [
            'proof-encore-mark-safe-check',
            'proof-encore-mark-later-change',
            'proof-encore-mark-impact-path',
            'proof-encore-mark-leo-control',
            'proof-encore-mark-tool-frame',
          ],
        },
        {
          id: 'reasoning-encore-mark-acquittal',
          outcomeId: 'encore-mark-acquittal',
          scenarioPackageIds: ['moved-mark'],
          requiredEventCardIds: [
            'event-encore-mark-safe-check',
            'event-encore-mark-later-change',
            'event-encore-mark-impact-path',
            'event-encore-mark-leo-control',
            'event-encore-mark-tool-frame',
          ],
          requiredEvidenceLinkIds: [
            'proof-encore-mark-safe-check',
            'proof-encore-mark-later-change',
            'proof-encore-mark-impact-path',
            'proof-encore-mark-leo-control',
          ],
        },
        {
          id: 'reasoning-encore-mark-mistrial',
          outcomeId: 'encore-mark-mistrial',
          scenarioPackageIds: ['moved-mark'],
          requiredEventCardIds: [
            'event-encore-mark-safe-check',
            'event-encore-mark-later-change',
            'event-encore-mark-impact-path',
            'event-encore-mark-leo-control',
            'event-encore-mark-tool-frame',
          ],
          requiredEvidenceLinkIds: [
            'proof-encore-mark-later-change',
            'proof-encore-mark-impact-path',
          ],
        },
        {
          id: 'reasoning-encore-weight-master',
          outcomeId: 'encore-weight-master',
          scenarioPackageIds: ['counterweight-fraud'],
          requiredEventCardIds: [
            'event-encore-weight-safe-check',
            'event-encore-weight-later-change',
            'event-encore-weight-unstable-cue',
            'event-encore-weight-adrian-control',
            'event-encore-weight-tool-frame',
          ],
          requiredEvidenceLinkIds: [
            'proof-encore-weight-safe-check',
            'proof-encore-weight-later-change',
            'proof-encore-weight-unstable-cue',
            'proof-encore-weight-adrian-control',
            'proof-encore-weight-tool-frame',
          ],
        },
        {
          id: 'reasoning-encore-weight-acquittal',
          outcomeId: 'encore-weight-acquittal',
          scenarioPackageIds: ['counterweight-fraud'],
          requiredEventCardIds: [
            'event-encore-weight-safe-check',
            'event-encore-weight-later-change',
            'event-encore-weight-unstable-cue',
            'event-encore-weight-adrian-control',
            'event-encore-weight-tool-frame',
          ],
          requiredEvidenceLinkIds: [
            'proof-encore-weight-safe-check',
            'proof-encore-weight-later-change',
            'proof-encore-weight-unstable-cue',
            'proof-encore-weight-adrian-control',
          ],
        },
        {
          id: 'reasoning-encore-weight-mistrial',
          outcomeId: 'encore-weight-mistrial',
          scenarioPackageIds: ['counterweight-fraud'],
          requiredEventCardIds: [
            'event-encore-weight-safe-check',
            'event-encore-weight-later-change',
            'event-encore-weight-unstable-cue',
            'event-encore-weight-adrian-control',
            'event-encore-weight-tool-frame',
          ],
          requiredEvidenceLinkIds: [
            'proof-encore-weight-later-change',
            'proof-encore-weight-unstable-cue',
          ],
        },
        {
          id: 'reasoning-encore-conviction',
          outcomeId: 'encore-conviction',
          requiredEventCardIds: [],
          requiredEvidenceLinkIds: [],
        },
      ],
    },
    hints: [
      {
        id: 'encore-override-stage-hints',
        title: 'Read the override cable',
        nodeIds: ['encore-main-stage'],
        scenarioPackageIds: ['override-coverup'],
        targetType: 'observation',
        targetId: 'observation-encore-manual-override-trace',
        levels: [
          { id: 'encore-override-stage-hint-1', text: 'Treat the paint line as a timestamp, not decoration.', rankPenalty: 0 },
          { id: 'encore-override-stage-hint-2', text: 'Compare the cable’s route with the fresh paint crossed after inspection.', rankPenalty: 2 },
          { id: 'encore-override-stage-hint-3', text: 'Link the override position with the unbroken fresh paint: the cable moved after the safe check.', rankPenalty: 5 },
        ],
      },
      {
        id: 'encore-override-board-hints',
        title: 'Connect stage and live command',
        nodeIds: ['encore-strategy'],
        scenarioPackageIds: ['override-coverup'],
        targetType: 'conclusion',
        targetId: 'conclusion-encore-override-live-cue',
        levels: [
          { id: 'encore-override-board-hint-1', text: 'Build one chain for when the stage changed and one for how the command reached the live cue.', rankPenalty: 0 },
          { id: 'encore-override-board-hint-2', text: 'The safety tag dates the starting state. The cable, torn strip and console expose the later mechanism.', rankPenalty: 2 },
          { id: 'encore-override-board-hint-3', text: 'Timing: safety tag + override trace + console. Mechanism: override trace + torn cue strip + console.', rankPenalty: 6 },
        ],
      },
      {
        id: 'encore-override-ruth-hints',
        title: 'Answer Ruth’s unchanged-stage claim',
        nodeIds: ['encore-ruth-testimony'],
        scenarioPackageIds: ['override-coverup'],
        targetType: 'claim',
        targetId: 'reasoning-encore-ruth-change',
        levels: [
          { id: 'encore-override-ruth-hint-1', text: 'Press the words that stretch an 18:00 inspection across the whole evening.', rankPenalty: 0 },
          { id: 'encore-override-ruth-hint-2', text: 'Use the conclusion proving a manual override happened after the safe check.', rankPenalty: 3 },
        ],
      },
      {
        id: 'encore-override-mara-hints',
        title: 'Answer Mara’s override denial',
        nodeIds: ['encore-mara-testimony'],
        scenarioPackageIds: ['override-coverup'],
        targetType: 'claim',
        targetId: 'reasoning-encore-mara-override',
        levels: [
          { id: 'encore-override-mara-hint-1', text: 'Press Mara’s denial of any live override command.', rankPenalty: 0 },
          { id: 'encore-override-mara-hint-2', text: 'Present the conclusion joining the torn cue to the 20:47 console command.', rankPenalty: 3 },
        ],
      },
      {
        id: 'encore-override-reconstruction-hints',
        title: 'Rebuild the override cover-up',
        nodeIds: ['encore-reconstruction'],
        scenarioPackageIds: ['override-coverup'],
        targetType: 'reconstruction',
        targetId: 'last-encore-reconstruction',
        levels: [
          { id: 'encore-override-reconstruction-hint-1', text: 'Answer the five headings literally: safe state, later change, mechanism, controller, frame.', rankPenalty: 0 },
          { id: 'encore-override-reconstruction-hint-2', text: 'The cable is WHAT changed; the restored live cue is HOW LX-3 moved.', rankPenalty: 3 },
          { id: 'encore-override-reconstruction-hint-3', text: 'Order: signed safe tag, later cable movement, live override cue, Mara’s control, misleading red tool.', rankPenalty: 7 },
        ],
      },
      {
        id: 'encore-mark-stage-hints',
        title: 'Read the doubled stage mark',
        nodeIds: ['encore-main-stage'],
        scenarioPackageIds: ['moved-mark'],
        targetType: 'observation',
        targetId: 'observation-encore-doubled-stage-mark',
        levels: [
          { id: 'encore-mark-stage-hint-1', text: 'Look for which tape layer is clean and therefore newer.', rankPenalty: 0 },
          { id: 'encore-mark-stage-hint-2', text: 'The fresh strip crosses the older signed position rather than covering the same place.', rankPenalty: 2 },
          { id: 'encore-mark-stage-hint-3', text: 'Select the details proving a second mark was laid later and shifted inward.', rankPenalty: 5 },
        ],
      },
      {
        id: 'encore-mark-board-hints',
        title: 'Connect the moved position',
        nodeIds: ['encore-strategy'],
        scenarioPackageIds: ['moved-mark'],
        targetType: 'conclusion',
        targetId: 'conclusion-encore-mark-photo-shift',
        levels: [
          { id: 'encore-mark-board-hint-1', text: 'Build one chain that dates the change and one that isolates what moved.', rankPenalty: 0 },
          { id: 'encore-mark-board-hint-2', text: 'The tag and clean tape establish timing; the two photographs establish position.', rankPenalty: 2 },
          { id: 'encore-mark-board-hint-3', text: 'Timing: safety tag + doubled mark + current photo. Position: doubled mark + rehearsal photo + current photo.', rankPenalty: 6 },
        ],
      },
      {
        id: 'encore-mark-ruth-hints',
        title: 'Answer Ruth’s unchanged-stage claim',
        nodeIds: ['encore-ruth-testimony'],
        scenarioPackageIds: ['moved-mark'],
        targetType: 'claim',
        targetId: 'reasoning-encore-ruth-change',
        levels: [
          { id: 'encore-mark-ruth-hint-1', text: 'Press the claim that nothing on the floor changed after inspection.', rankPenalty: 0 },
          { id: 'encore-mark-ruth-hint-2', text: 'Use the conclusion dating the clean new mark after Devon’s safe check.', rankPenalty: 3 },
        ],
      },
      {
        id: 'encore-mark-leo-hints',
        title: 'Answer Leo’s exact-copy claim',
        nodeIds: ['encore-leo-testimony'],
        scenarioPackageIds: ['moved-mark'],
        targetType: 'claim',
        targetId: 'reasoning-encore-leo-mark',
        levels: [
          { id: 'encore-mark-leo-hint-1', text: 'Press the words “copied exactly” and compare fixed scenery, not people.', rankPenalty: 0 },
          { id: 'encore-mark-leo-hint-2', text: 'Present the conclusion that aligned photographs isolate the mark’s shift.', rankPenalty: 3 },
        ],
      },
      {
        id: 'encore-mark-reconstruction-hints',
        title: 'Rebuild the moved-mark route',
        nodeIds: ['encore-reconstruction'],
        scenarioPackageIds: ['moved-mark'],
        targetType: 'reconstruction',
        targetId: 'last-encore-reconstruction',
        levels: [
          { id: 'encore-mark-reconstruction-hint-1', text: 'Separate when the floor changed from how the new position created danger.', rankPenalty: 0 },
          { id: 'encore-mark-reconstruction-hint-2', text: 'The new tape is WHAT changed; Celeste beneath LX-3 is HOW it became dangerous.', rankPenalty: 3 },
          { id: 'encore-mark-reconstruction-hint-3', text: 'Order: signed safe tag, later tape reset, shifted impact path, Leo’s control, misleading red tool.', rankPenalty: 7 },
        ],
      },
      {
        id: 'encore-weight-stage-hints',
        title: 'Read the counterweight gap',
        nodeIds: ['encore-main-stage'],
        scenarioPackageIds: ['counterweight-fraud'],
        targetType: 'observation',
        targetId: 'observation-encore-counterweight-gap',
        levels: [
          { id: 'encore-weight-stage-hint-1', text: 'Dust can preserve the outline of what used to occupy a rail position.', rankPenalty: 0 },
          { id: 'encore-weight-stage-hint-2', text: 'Compare the clean eight-kilogram gap with the undisturbed dusty rail.', rankPenalty: 2 },
          { id: 'encore-weight-stage-hint-3', text: 'Identify the clean missing-block outline as a later removal, not an original empty slot.', rankPenalty: 5 },
        ],
      },
      {
        id: 'encore-weight-board-hints',
        title: 'Connect manifest and locked rail',
        nodeIds: ['encore-strategy'],
        scenarioPackageIds: ['counterweight-fraud'],
        targetType: 'conclusion',
        targetId: 'conclusion-encore-weight-manifest-mismatch',
        levels: [
          { id: 'encore-weight-board-hint-1', text: 'Build one chain that dates the removal and one that proves exactly what is missing.', rankPenalty: 0 },
          { id: 'encore-weight-board-hint-2', text: 'The tag and clean gap establish timing; the signed manifest and rail establish the mismatch.', rankPenalty: 2 },
          { id: 'encore-weight-board-hint-3', text: 'Timing: safety tag + counterweight gap + rail photo. Mismatch: gap + signed manifest + rail photo.', rankPenalty: 6 },
        ],
      },
      {
        id: 'encore-weight-ruth-hints',
        title: 'Answer Ruth’s unchanged-stage claim',
        nodeIds: ['encore-ruth-testimony'],
        scenarioPackageIds: ['counterweight-fraud'],
        targetType: 'claim',
        targetId: 'reasoning-encore-ruth-change',
        levels: [
          { id: 'encore-weight-ruth-hint-1', text: 'Press the claim that the balanced rail stayed unchanged after inspection.', rankPenalty: 0 },
          { id: 'encore-weight-ruth-hint-2', text: 'Use the conclusion proving the eight-kilogram block disappeared after Devon’s check.', rankPenalty: 3 },
        ],
      },
      {
        id: 'encore-weight-adrian-hints',
        title: 'Answer Adrian’s matching-manifest claim',
        nodeIds: ['encore-adrian-testimony'],
        scenarioPackageIds: ['counterweight-fraud'],
        targetType: 'claim',
        targetId: 'reasoning-encore-adrian-rail',
        levels: [
          { id: 'encore-weight-adrian-hint-1', text: 'Press the word “matched” and audit one numbered position.', rankPenalty: 0 },
          { id: 'encore-weight-adrian-hint-2', text: 'Present the conclusion that position 6 cannot match both the manifest and locked rail.', rankPenalty: 3 },
        ],
      },
      {
        id: 'encore-weight-reconstruction-hints',
        title: 'Rebuild the counterweight fraud',
        nodeIds: ['encore-reconstruction'],
        scenarioPackageIds: ['counterweight-fraud'],
        targetType: 'reconstruction',
        targetId: 'last-encore-reconstruction',
        levels: [
          { id: 'encore-weight-reconstruction-hint-1', text: 'Separate when the weight vanished from how the missing mass destabilised LX-3.', rankPenalty: 0 },
          { id: 'encore-weight-reconstruction-hint-2', text: 'The missing block is WHAT changed; lowering an unbalanced LX-3 is HOW danger followed.', rankPenalty: 3 },
          { id: 'encore-weight-reconstruction-hint-3', text: 'Order: signed balance check, later block removal, unstable live cue, Adrian’s control, misleading red tool.', rankPenalty: 7 },
        ],
      },
    ],
    courtEntry: {
      rules: [
        {
          id: 'encore-override-court-entry',
          scenarioPackageIds: ['override-coverup'],
          minimumConclusionIds: [
            'conclusion-encore-override-after-check',
            'conclusion-encore-override-live-cue',
          ],
        },
        {
          id: 'encore-mark-court-entry',
          scenarioPackageIds: ['moved-mark'],
          minimumConclusionIds: [
            'conclusion-encore-mark-after-check',
            'conclusion-encore-mark-photo-shift',
          ],
        },
        {
          id: 'encore-weight-court-entry',
          scenarioPackageIds: ['counterweight-fraud'],
          minimumConclusionIds: [
            'conclusion-encore-weight-after-check',
            'conclusion-encore-weight-manifest-mismatch',
          ],
        },
      ],
    },
  },
  scenarioPackages: [
    {
      id: 'override-coverup',
      weight: 1,
      culpritId: 'venn',
      motiveId: 'keep-sold-out-performance-running',
      methodId: 'insert-lowering-cue-and-use-manual-override',
      activeWitnessIds: ['calder', 'venn'],
      evidencePlacements: [
        { evidenceId: 'encore-incident-geometry', sceneObjectId: 'encore-fallen-clamp' },
        { evidenceId: 'encore-red-tool', sceneObjectId: 'encore-red-tool' },
        { evidenceId: 'encore-safety-tag', sceneObjectId: 'encore-safety-tag' },
        { evidenceId: 'encore-manual-override-trace', sceneObjectId: 'encore-override-cable' },
        { evidenceId: 'encore-cue-console-history', sceneObjectId: 'encore-cue-console' },
        { evidenceId: 'encore-booth-sight-line', sceneObjectId: 'encore-booth-sight-line' },
        { evidenceId: 'encore-torn-cue-strip', sceneObjectId: 'encore-torn-cue-strip' },
        { evidenceId: 'encore-prompt-book-page', sceneObjectId: 'encore-prompt-book' },
      ],
      visualOverrides: [],
      testimonyStatementIds: [
        'encore-ruth-safety-claim',
        'encore-ruth-no-change-claim',
        'encore-ruth-tool-claim',
        'encore-mara-stop-claim',
        'encore-mara-override-claim',
        'encore-mara-devon-claim',
      ],
      contradictionRuleIds: [
        'encore-post-inspection-change',
        'encore-inserted-override-contradiction',
      ],
      requiredTruthFlags: ['truth.encoreOverrideCoverup'],
    },
    {
      id: 'moved-mark',
      weight: 1,
      culpritId: 'ash',
      motiveId: 'replace-celeste-as-lead',
      methodId: 'move-celeste-mark-beneath-maintenance-light',
      activeWitnessIds: ['calder', 'ash'],
      evidencePlacements: [
        {
          evidenceId: 'encore-incident-geometry',
          sceneObjectId: 'encore-fallen-clamp',
        },
        {
          evidenceId: 'encore-red-tool',
          sceneObjectId: 'encore-red-tool',
        },
        {
          evidenceId: 'encore-safety-tag',
          sceneObjectId: 'encore-safety-tag',
        },
        {
          evidenceId: 'encore-doubled-stage-mark',
          sceneObjectId: 'encore-doubled-stage-mark',
        },
        {
          evidenceId: 'encore-cue-console-history',
          sceneObjectId: 'encore-cue-console',
        },
        {
          evidenceId: 'encore-booth-sight-line',
          sceneObjectId: 'encore-booth-sight-line',
        },
        {
          evidenceId: 'encore-rehearsal-photo',
          sceneObjectId: 'encore-rehearsal-photo',
        },
        {
          evidenceId: 'encore-current-stage-photo',
          sceneObjectId: 'encore-current-stage-photo',
        },
      ],
      visualOverrides: [],
      testimonyStatementIds: [
        'encore-ruth-safety-claim',
        'encore-ruth-no-change-claim',
        'encore-ruth-tool-claim',
        'encore-leo-blocking-claim',
        'encore-leo-mark-claim',
        'encore-leo-corridor-claim',
      ],
      contradictionRuleIds: [
        'encore-moved-mark-post-inspection-change',
        'encore-moved-mark-contradiction',
      ],
      requiredTruthFlags: ['truth.encoreMovedMark'],
    },
    {
      id: 'counterweight-fraud',
      weight: 1,
      culpritId: 'cross',
      motiveId: 'trigger-insured-production-shutdown',
      methodId: 'remove-eight-kilogram-lx3-counterweight',
      activeWitnessIds: ['calder', 'cross'],
      evidencePlacements: [
        {
          evidenceId: 'encore-incident-geometry',
          sceneObjectId: 'encore-fallen-clamp',
        },
        {
          evidenceId: 'encore-red-tool',
          sceneObjectId: 'encore-red-tool',
        },
        {
          evidenceId: 'encore-safety-tag',
          sceneObjectId: 'encore-safety-tag',
        },
        {
          evidenceId: 'encore-counterweight-gap',
          sceneObjectId: 'encore-counterweight-gap',
        },
        {
          evidenceId: 'encore-cue-console-history',
          sceneObjectId: 'encore-cue-console',
        },
        {
          evidenceId: 'encore-booth-sight-line',
          sceneObjectId: 'encore-booth-sight-line',
        },
        {
          evidenceId: 'encore-signed-manifest',
          sceneObjectId: 'encore-signed-manifest',
        },
        {
          evidenceId: 'encore-current-rail-photo',
          sceneObjectId: 'encore-current-rail-photo',
        },
      ],
      visualOverrides: [],
      testimonyStatementIds: [
        'encore-ruth-safety-claim',
        'encore-ruth-no-change-claim',
        'encore-ruth-tool-claim',
        'encore-adrian-manifest-claim',
        'encore-adrian-curtain-claim',
        'encore-adrian-finance-claim',
      ],
      contradictionRuleIds: [
        'encore-counterweight-post-inspection-change',
        'encore-missing-counterweight-contradiction',
      ],
      requiredTruthFlags: ['truth.encoreCounterweightFraud'],
    },
  ],
  scenarioPresentation: [
    {
      scenarioPackageId: 'override-coverup',
      strategy: {
        nodeId: 'encore-strategy',
        decisionId: 'encore-pack-override-file',
        fileTab: 'DEVON HALE · DEFENCE',
        fileTitle: 'THE LATER OVERRIDE',
        preparedEvidenceIds: [
          'encore-safety-tag',
          'encore-manual-override-trace',
          'encore-red-tool',
          'encore-cue-console-history',
          'encore-inserted-override-cue',
        ],
      },
      testimonyRounds: [
        {
          nodeId: 'encore-ruth-testimony',
          focusSubject: 'stage setup after six o’clock',
          challenge: {
            witnessClaim: 'Nothing changed after Devon’s inspection',
            acceptedText:
              'The cable trace crosses paint added after the 18:00 check. The stage changed later, so Devon’s safe inspection did not cause the encore movement.',
          },
        },
        {
          nodeId: 'encore-mara-testimony',
          focusSubject: 'manual override after the warning',
          challenge: {
            witnessClaim: 'Mara never issued an override',
            acceptedText:
              'The restored strip places Mara’s handwritten LX-3 override inside the live cue order. Her denial cannot survive the prompt-book record.',
          },
        },
      ],
    },
    {
      scenarioPackageId: 'moved-mark',
      strategy: {
        nodeId: 'encore-strategy',
        decisionId: 'encore-pack-moved-mark-file',
        fileTab: 'DEVON HALE · DEFENCE',
        fileTitle: 'THE MOVED POSITION',
        preparedEvidenceIds: [
          'encore-safety-tag',
          'encore-doubled-stage-mark',
          'encore-red-tool',
          'encore-cue-console-history',
          'encore-moved-stage-mark',
        ],
      },
      testimonyRounds: [
        {
          nodeId: 'encore-ruth-testimony',
          focusSubject: 'stage setup after six o’clock',
          challenge: {
            witnessClaim: 'Nothing changed after Devon’s inspection',
            acceptedText:
              'The clean glow tape crosses Celeste’s older signed mark. Her stage position changed after the 18:00 inspection, so Devon’s safe check did not put her beneath the light.',
          },
        },
        {
          nodeId: 'encore-leo-testimony',
          focusSubject: 'Celeste’s final encore position',
          challenge: {
            witnessClaim: 'Celeste’s position mark never moved',
            acceptedText:
              'The aligned photographs hold the scenery still while the two marks remain apart. Leo’s reset placed Celeste beneath LX-3.',
          },
        },
      ],
    },
    {
      scenarioPackageId: 'counterweight-fraud',
      strategy: {
        nodeId: 'encore-strategy',
        decisionId: 'encore-pack-counterweight-file',
        fileTab: 'DEVON HALE · DEFENCE',
        fileTitle: 'THE MISSING WEIGHT',
        preparedEvidenceIds: [
          'encore-safety-tag',
          'encore-counterweight-gap',
          'encore-red-tool',
          'encore-cue-console-history',
          'encore-missing-counterweight',
        ],
      },
      testimonyRounds: [
        {
          nodeId: 'encore-ruth-testimony',
          focusSubject: 'stage setup after six o’clock',
          challenge: {
            witnessClaim: 'Nothing changed after Devon’s inspection',
            acceptedText:
              'The clean eight-kilogram gap interrupts dust that settled after Devon’s balance check. The rail changed later, so his safe inspection did not create the instability.',
          },
        },
        {
          nodeId: 'encore-adrian-testimony',
          focusSubject: 'the LX-3 rail at curtain-up',
          challenge: {
            witnessClaim: 'The rail still matched the signed manifest',
            acceptedText:
              'The aligned rail leaves position 6 empty where Adrian’s manifest requires eight kilograms. His locked system did not match his own signed record.',
          },
        },
      ],
    },
  ],
  reconstructionPresentation: [
    {
      nodeId: 'encore-reconstruction',
      rendererKind: 'theatreSequence',
      backgroundAssetId: 'encore-scene-stage',
      eyebrow: 'Final theatre reconstruction',
      title: 'Replay the dangerous encore',
      explanationTitle: 'Build one continuous explanation',
      explanation:
        'Touch four places: prove the later change, replay the intervention, identify who controlled it and answer the evidence against Devon.',
      revealKicker: 'ENCORE STEP VERIFIED',
      nextStageLabel: 'Continue the reconstruction',
      completeRevealLabel: 'See the complete defence theory',
      finalActionLabel: 'Ask for Devon’s verdict',
      earlyExitLabel: 'Stop the reconstruction and accept the current record',
      culpritKicker: 'THE EVIDENCE LEADS TO',
      scenarioPackages: [
        {
          scenarioPackageId: 'override-coverup',
          stages: [
            {
              argumentLinkId: 'encore-link-later-change',
              kicker: 'STEP 01 · AFTER THE CHECK',
              title: 'Place the override trace after 18:00',
              instruction: 'Tap the lighting line to compare the safety tag and fresh paint.',
              hotspot: { left: '52%', top: '17%', width: '30%', height: '25%' },
              marker: 'TIME',
              revealTitle: 'The stage changed after Devon left',
              revealText:
                'The signed tag fixes a safe 18:00 state; the cable trace sits on later paint.',
            },
            {
              argumentLinkId: 'encore-link-hidden-cue',
              kicker: 'STEP 02 · THE REMOVED COMMAND',
              title: 'Restore the LX-3 override',
              instruction: 'Tap the control position to place the torn cue back into the encore.',
              hotspot: { left: '10%', top: '48%', width: '30%', height: '30%' },
              marker: 'CUE',
              revealTitle: 'The dangerous command belonged to the show',
              revealText:
                'The inserted strip orders the same 20:47 manual movement recorded by the console.',
            },
            {
              argumentLinkId: 'encore-link-mara-control',
              kicker: 'STEP 03 · WHO CONTROLLED IT',
              title: 'Connect the emergency cue to Mara',
              instruction: 'Tap the prompt-book position to identify who authored emergency cues.',
              hotspot: { left: '34%', top: '34%', width: '28%', height: '30%' },
              marker: 'CONTROL',
              revealTitle: 'Mara controlled the override cue',
              revealText:
                'The prompt book was her responsibility, and her handwritten insert ordered the movement.',
            },
            {
              argumentLinkId: 'encore-link-tool-misdirection',
              kicker: 'STEP 04 · THE PLANTED STORY',
              title: 'Separate Devon’s tool from the override',
              instruction: 'Tap the access ladder to test what the tool actually proves.',
              hotspot: { left: '70%', top: '42%', width: '22%', height: '38%' },
              marker: 'MISDIRECT',
              revealTitle: 'The tool identified an owner, not an operator',
              revealText:
                'Fresh placement and the blocked booth view make the tool a diversion, not proof Devon ran LX-3.',
            },
          ],
          overlays: [],
          finalStamp: {
            kicker: 'THE COMPLETE DEFENCE',
            statement: 'DEVON ≠ OVERRIDE',
          },
          culpritSummary:
            'Mara inserted an unauthorised LX-3 command, forced the sold-out encore to continue and used Devon’s tool to redirect blame.',
        },
        {
          scenarioPackageId: 'moved-mark',
          stages: [
            {
              argumentLinkId: 'encore-mark-link-later-change',
              kicker: 'STEP 01 · AFTER THE CHECK',
              title: 'Place the clean tape after 18:00',
              instruction:
                'Tap the stage floor to compare the signed mark with the clean strip above it.',
              hotspot: { left: '42%', top: '62%', width: '32%', height: '28%' },
              marker: 'TIME',
              revealTitle: 'Celeste’s position changed after Devon left',
              revealText:
                'The older signed tape gathered dust; the clean strip was laid over it later.',
            },
            {
              argumentLinkId: 'encore-mark-link-comparison',
              kicker: 'STEP 02 · THE MOVED POSITION',
              title: 'Hold the scenery still',
              instruction:
                'Tap the performance area to align the rehearsal and encore photographs.',
              hotspot: { left: '14%', top: '34%', width: '34%', height: '34%' },
              marker: 'MARK',
              revealTitle: 'The floor marks do not overlap',
              revealText:
                'Fixed scenery aligns while Celeste’s encore position shifts beneath LX-3.',
            },
            {
              argumentLinkId: 'encore-mark-link-leo-control',
              kicker: 'STEP 03 · WHO RESET IT',
              title: 'Connect the reset to Leo',
              instruction:
                'Tap the signed rehearsal position to identify who controlled the glow tape.',
              hotspot: { left: '34%', top: '48%', width: '28%', height: '30%' },
              marker: 'CONTROL',
              revealTitle: 'Leo controlled the final position mark',
              revealText:
                'Leo signed the rehearsal image and admitted resetting the glow tape before the house opened.',
            },
            {
              argumentLinkId: 'encore-mark-link-intent',
              kicker: 'STEP 04 · THE DANGEROUS ROUTE',
              title: 'Place Celeste beneath the unsafe light',
              instruction:
                'Tap the impact path to connect the moved mark with the falling clamp.',
              hotspot: { left: '66%', top: '24%', width: '26%', height: '38%' },
              marker: 'ROUTE',
              revealTitle: 'The mark, not Devon’s tool, directed Celeste',
              revealText:
                'The moved tape explains her position under LX-3; the tool identifies no control over that reset.',
            },
          ],
          overlays: [],
          finalStamp: {
            kicker: 'THE COMPLETE DEFENCE',
            statement: 'DEVON ≠ MOVED MARK',
          },
          culpritSummary:
            'Leo moved Celeste’s glow-tape mark beneath a light already flagged for maintenance, then relied on Devon’s earlier argument to redirect suspicion.',
        },
        {
          scenarioPackageId: 'counterweight-fraud',
          stages: [
            {
              argumentLinkId: 'encore-weight-link-later-change',
              kicker: 'STEP 01 · AFTER THE CHECK',
              title: 'Place the empty slot after 18:00',
              instruction:
                'Tap the fly rail to compare Devon’s safe balance check with the clean gap.',
              hotspot: { left: '54%', top: '10%', width: '28%', height: '28%' },
              marker: 'TIME',
              revealTitle: 'A weight disappeared after Devon left',
              revealText:
                'Dust settled around the block after inspection; its sharp empty outline records later removal.',
            },
            {
              argumentLinkId: 'encore-weight-link-comparison',
              kicker: 'STEP 02 · THE MISSING BLOCK',
              title: 'Audit the current rail',
              instruction:
                'Tap the rail positions to overlay the signed manifest on the current photograph.',
              hotspot: { left: '12%', top: '40%', width: '34%', height: '34%' },
              marker: '8 KG',
              revealTitle: 'Position 6 lost eight kilograms',
              revealText:
                'Every manifest block aligns except the weight required to stabilise LX-3.',
            },
            {
              argumentLinkId: 'encore-weight-link-adrian-control',
              kicker: 'STEP 03 · WHO HELD THE KEY',
              title: 'Connect the locked rail to Adrian',
              instruction:
                'Tap the manifest authority box to identify who controlled the purchase and key.',
              hotspot: { left: '34%', top: '34%', width: '28%', height: '30%' },
              marker: 'CONTROL',
              revealTitle: 'Adrian controlled the missing weight',
              revealText:
                'He authorised the manifest and alone held the locked rail-room key.',
            },
            {
              argumentLinkId: 'encore-weight-link-misdirection',
              kicker: 'STEP 04 · THE PLANTED STORY',
              title: 'Separate Devon’s tool from the rail',
              instruction:
                'Tap the access ladder to test whether the tool explains the missing weight.',
              hotspot: { left: '70%', top: '42%', width: '22%', height: '38%' },
              marker: 'MISDIRECT',
              revealTitle: 'The tool did not unlock or rebalance LX-3',
              revealText:
                'Its recent placement points at Devon while the locked missing weight points to Adrian’s control.',
            },
          ],
          overlays: [],
          finalStamp: {
            kicker: 'THE COMPLETE DEFENCE',
            statement: 'DEVON ≠ MISSING WEIGHT',
          },
          culpritSummary:
            'Adrian removed the eight-kilogram block to trigger an insured shutdown, retained the obsolete manifest and used Devon’s tool to redirect blame.',
        },
      ],
    },
  ],
  statements: [
    {
      id: 'encore-ruth-safety-claim',
      speakerId: 'calder',
      text: 'Devon signed the lighting rig as safe at six o’clock.',
      pressedText:
        'Ruth confirms the tag describes the stage only at 18:00, not during the later encore.',
      tags: ['inspection', 'time'],
    },
    {
      id: 'encore-ruth-no-change-claim',
      speakerId: 'calder',
      text: 'Nothing about the stage setup changed between his inspection and the encore.',
      pressedText:
        'Ruth commits to the full 18:00–20:47 window: no cable, floor mark or counterweight changed after Devon signed the stage safe.',
      tags: ['stage-change', 'time', 'central-claim'],
      pressEffects: [
        { type: 'setFlag', key: 'encoreRuthChangeClaimPressed', value: true },
      ],
    },
    {
      id: 'encore-ruth-tool-claim',
      speakerId: 'calder',
      text: 'Devon’s own adjustment tool was found on the access ladder.',
      pressedText:
        'Ruth identifies the owner correctly but cannot say who placed the tool on the ladder.',
      tags: ['tool', 'identity'],
    },
    {
      id: 'encore-mara-stop-claim',
      speakerId: 'venn',
      text: 'I stopped the lighting sequence as soon as the safety warning appeared.',
      pressedText:
        'Mara admits the warning appeared before the final LX-3 movement—and that cancelling the encore would trigger the contract review ending her position.',
      tags: ['warning', 'sequence'],
      availableWhen: [overrideScenario],
    },
    {
      id: 'encore-mara-override-claim',
      speakerId: 'venn',
      text: 'I never issued a manual override after that warning.',
      pressedText:
        'Mara confirms only the stage manager writes emergency commands into the prompt book.',
      tags: ['override', 'prompt-book', 'central-claim'],
      availableWhen: [overrideScenario],
      pressEffects: [
        { type: 'setFlag', key: 'encoreMaraOverrideClaimPressed', value: true },
      ],
    },
    {
      id: 'encore-mara-devon-claim',
      speakerId: 'venn',
      text: 'Only Devon had a reason to climb to the lighting rig.',
      pressedText:
        'Mara relies on the tool’s location, but the booth could not see the ladder and the dust shows recent placement.',
      tags: ['tool', 'ladder', 'identity'],
      availableWhen: [overrideScenario],
    },
    {
      id: 'encore-leo-blocking-claim',
      speakerId: 'ash',
      text: 'Celeste followed exactly the same blocking she used at rehearsal.',
      pressedText:
        'Leo says the scenery and route stayed fixed, making the rehearsal photograph a direct comparison.',
      tags: ['blocking', 'rehearsal'],
      availableWhen: [movedMarkScenario],
    },
    {
      id: 'encore-leo-mark-claim',
      speakerId: 'ash',
      text: 'Her final position mark never moved.',
      pressedText:
        'Leo confirms he personally reset the glow tape before the house opened and says he copied its rehearsal position exactly.',
      tags: ['stage-mark', 'position', 'central-claim'],
      availableWhen: [movedMarkScenario],
      pressEffects: [
        { type: 'setFlag', key: 'encoreLeoMarkClaimPressed', value: true },
      ],
    },
    {
      id: 'encore-leo-corridor-claim',
      speakerId: 'ash',
      text: 'I stayed in the dressing corridor throughout the encore.',
      pressedText:
        'Leo admits he laid the tape before the audience entered, after being told the lead role would become his only if Celeste withdrew.',
      tags: ['corridor', 'timing'],
      availableWhen: [movedMarkScenario],
    },
    {
      id: 'encore-adrian-manifest-claim',
      speakerId: 'cross',
      text: 'Every counterweight listed that morning remained on the rail.',
      pressedText:
        'Adrian confirms his signature approved the morning weight plan, including eight kilograms at position 6.',
      tags: ['manifest', 'counterweight'],
      availableWhen: [counterweightScenario],
    },
    {
      id: 'encore-adrian-curtain-claim',
      speakerId: 'cross',
      text: 'The fly system still matched that signed manifest at curtain-up.',
      pressedText:
        'Adrian confirms he alone authorised weight purchases and held the locked rail-room key.',
      tags: ['manifest', 'rail', 'central-claim'],
      availableWhen: [counterweightScenario],
      pressEffects: [
        {
          type: 'setFlag',
          key: 'encoreAdrianManifestClaimPressed',
          value: true,
        },
      ],
    },
    {
      id: 'encore-adrian-finance-claim',
      speakerId: 'cross',
      text: 'Production staff had no financial reason to stop the show.',
      pressedText:
        'Adrian admits the production was losing money and a shutdown would activate insurance while releasing the theatre from its contract.',
      tags: ['finance', 'motive'],
      availableWhen: [counterweightScenario],
    },
  ],
  contradictionRules: [
    {
      id: 'encore-post-inspection-change',
      statementId: 'encore-ruth-no-change-claim',
      acceptedEvidenceIds: ['encore-manual-override-trace'],
      availableWhen: [overrideScenario],
      requires: [
        { type: 'evidenceExamined', evidenceId: 'encore-manual-override-trace' },
        { type: 'flagEquals', key: 'encoreFilePrepared', value: true },
        { type: 'flagEquals', key: 'encoreRuthChangeClaimPressed', value: true },
      ],
      successEffects: [
        {
          type: 'exposeContradiction',
          contradictionId: 'encore-post-inspection-change',
        },
        { type: 'admitEvidence', evidenceId: 'encore-manual-override-trace' },
      ],
      successNextNodeId: 'encore-mara-testimony',
    },
    {
      id: 'encore-inserted-override-contradiction',
      statementId: 'encore-mara-override-claim',
      acceptedEvidenceIds: ['encore-inserted-override-cue'],
      availableWhen: [overrideScenario],
      requires: [
        { type: 'evidenceExamined', evidenceId: 'encore-inserted-override-cue' },
        { type: 'flagEquals', key: 'encoreFilePrepared', value: true },
        { type: 'flagEquals', key: 'encoreMaraOverrideClaimPressed', value: true },
      ],
      successEffects: [
        {
          type: 'exposeContradiction',
          contradictionId: 'encore-inserted-override-contradiction',
        },
        { type: 'admitEvidence', evidenceId: 'encore-inserted-override-cue' },
      ],
      successNextNodeId: 'encore-reconstruction',
    },
    {
      id: 'encore-moved-mark-post-inspection-change',
      statementId: 'encore-ruth-no-change-claim',
      acceptedEvidenceIds: ['encore-doubled-stage-mark'],
      availableWhen: [movedMarkScenario],
      requires: [
        { type: 'evidenceExamined', evidenceId: 'encore-doubled-stage-mark' },
        { type: 'flagEquals', key: 'encoreFilePrepared', value: true },
        { type: 'flagEquals', key: 'encoreRuthChangeClaimPressed', value: true },
      ],
      successEffects: [
        {
          type: 'exposeContradiction',
          contradictionId: 'encore-moved-mark-post-inspection-change',
        },
        { type: 'admitEvidence', evidenceId: 'encore-doubled-stage-mark' },
      ],
      successNextNodeId: 'encore-leo-testimony',
    },
    {
      id: 'encore-moved-mark-contradiction',
      statementId: 'encore-leo-mark-claim',
      acceptedEvidenceIds: ['encore-moved-stage-mark'],
      availableWhen: [movedMarkScenario],
      requires: [
        { type: 'evidenceExamined', evidenceId: 'encore-moved-stage-mark' },
        { type: 'flagEquals', key: 'encoreFilePrepared', value: true },
        { type: 'flagEquals', key: 'encoreLeoMarkClaimPressed', value: true },
      ],
      successEffects: [
        {
          type: 'exposeContradiction',
          contradictionId: 'encore-moved-mark-contradiction',
        },
        { type: 'admitEvidence', evidenceId: 'encore-moved-stage-mark' },
      ],
      successNextNodeId: 'encore-reconstruction',
    },
    {
      id: 'encore-counterweight-post-inspection-change',
      statementId: 'encore-ruth-no-change-claim',
      acceptedEvidenceIds: ['encore-counterweight-gap'],
      availableWhen: [counterweightScenario],
      requires: [
        { type: 'evidenceExamined', evidenceId: 'encore-counterweight-gap' },
        { type: 'flagEquals', key: 'encoreFilePrepared', value: true },
        { type: 'flagEquals', key: 'encoreRuthChangeClaimPressed', value: true },
      ],
      successEffects: [
        {
          type: 'exposeContradiction',
          contradictionId: 'encore-counterweight-post-inspection-change',
        },
        { type: 'admitEvidence', evidenceId: 'encore-counterweight-gap' },
      ],
      successNextNodeId: 'encore-adrian-testimony',
    },
    {
      id: 'encore-missing-counterweight-contradiction',
      statementId: 'encore-adrian-curtain-claim',
      acceptedEvidenceIds: ['encore-missing-counterweight'],
      availableWhen: [counterweightScenario],
      requires: [
        { type: 'evidenceExamined', evidenceId: 'encore-missing-counterweight' },
        { type: 'flagEquals', key: 'encoreFilePrepared', value: true },
        {
          type: 'flagEquals',
          key: 'encoreAdrianManifestClaimPressed',
          value: true,
        },
      ],
      successEffects: [
        {
          type: 'exposeContradiction',
          contradictionId: 'encore-missing-counterweight-contradiction',
        },
        { type: 'admitEvidence', evidenceId: 'encore-missing-counterweight' },
      ],
      successNextNodeId: 'encore-reconstruction',
    },
  ],
  nodes: [
    {
      id: 'encore-briefing',
      type: 'narrative',
      chapter: 'Client briefing',
      title: 'The light that fell after the check',
      body: 'Devon signed a safe rig at 18:00. The dangerous encore movement happened at 20:47.',
      actionLabel: 'Enter the main stage',
      transitions: [
        {
          id: 'encore-enter-stage',
          label: 'Enter the main stage',
          nextNodeId: 'encore-main-stage',
        },
      ],
    },
    {
      id: 'encore-main-stage',
      type: 'visualScene',
      chapter: 'Theatre investigation',
      title: 'Calder Theatre main stage',
      locationId: 'encore-main-stage-location',
      backgroundAssetId: 'encore-scene-stage',
      requiredDiscoveryIdsByScenario: {
        'override-coverup': [
          'encore-safety-tag',
          'encore-manual-override-trace',
        ],
        'moved-mark': [
          'encore-safety-tag',
          'encore-doubled-stage-mark',
        ],
        'counterweight-fraud': [
          'encore-safety-tag',
          'encore-counterweight-gap',
        ],
      },
      objects: [
        {
          id: 'encore-fallen-clamp',
          label: 'Fallen light clamp',
          accessibilityDescription: 'The damaged clamp resting near centre stage.',
          anchor: { x: 0.18, y: 0.69, width: 0.29, height: 0.22 },
          affordance: 'edge',
          interaction: 'inspect',
          effects: [
            { type: 'discoverEvidence', evidenceId: 'encore-incident-geometry' },
          ],
        },
        {
          id: 'encore-red-tool',
          label: 'Devon’s red tool',
          accessibilityDescription: 'A red adjustment tool on the access ladder.',
          anchor: { x: 0.68, y: 0.58, width: 0.24, height: 0.15 },
          affordance: 'edge',
          interaction: 'collect',
          effects: [
            { type: 'discoverEvidence', evidenceId: 'encore-red-tool' },
          ],
        },
        {
          id: 'encore-safety-tag',
          label: 'Signed safety tag',
          accessibilityDescription: 'The intact 18:00 safety tag on the lighting rail.',
          anchor: { x: 0.1, y: 0.39, width: 0.25, height: 0.23 },
          affordance: 'pulse',
          interaction: 'inspect',
          effects: [
            { type: 'discoverEvidence', evidenceId: 'encore-safety-tag' },
          ],
        },
        {
          id: 'encore-override-cable',
          label: 'Manual override cable',
          accessibilityDescription: 'An override cable pulled beyond its marked safe line.',
          anchor: { x: 0.39, y: 0.2, width: 0.23, height: 0.27 },
          affordance: 'motion',
          interaction: 'inspect',
          availableWhen: [overrideScenario],
          effects: [
            { type: 'discoverEvidence', evidenceId: 'encore-manual-override-trace' },
            { type: 'examineEvidence', evidenceId: 'encore-manual-override-trace' },
          ],
        },
        {
          id: 'encore-doubled-stage-mark',
          label: 'Doubled glow-tape mark',
          accessibilityDescription:
            'A clean glow-tape strip crossing Celeste’s older signed mark.',
          anchor: { x: 0.48, y: 0.75, width: 0.34, height: 0.15 },
          affordance: 'edge',
          interaction: 'inspect',
          availableWhen: [movedMarkScenario],
          effects: [
            {
              type: 'discoverEvidence',
              evidenceId: 'encore-doubled-stage-mark',
            },
            {
              type: 'examineEvidence',
              evidenceId: 'encore-doubled-stage-mark',
            },
          ],
        },
        {
          id: 'encore-counterweight-gap',
          label: 'Empty counterweight slot',
          accessibilityDescription:
            'A clean eight-kilogram gap in the dusty LX-3 weight rail.',
          anchor: { x: 0.61, y: 0.05, width: 0.34, height: 0.25 },
          affordance: 'edge',
          interaction: 'inspect',
          availableWhen: [counterweightScenario],
          effects: [
            {
              type: 'discoverEvidence',
              evidenceId: 'encore-counterweight-gap',
            },
            {
              type: 'examineEvidence',
              evidenceId: 'encore-counterweight-gap',
            },
          ],
        },
      ],
      transitions: [
        {
          id: 'encore-enter-booth',
          label: 'Follow the command to the control booth',
          nextNodeId: 'encore-control-booth',
          availableWhen: [
            overrideScenario,
            { type: 'evidenceDiscovered', evidenceId: 'encore-safety-tag' },
            { type: 'evidenceExamined', evidenceId: 'encore-manual-override-trace' },
          ],
        },
        {
          id: 'encore-mark-enter-booth',
          label: 'Compare the stage record in the control booth',
          nextNodeId: 'encore-control-booth',
          availableWhen: [
            movedMarkScenario,
            { type: 'evidenceDiscovered', evidenceId: 'encore-safety-tag' },
            { type: 'evidenceExamined', evidenceId: 'encore-doubled-stage-mark' },
          ],
        },
        {
          id: 'encore-weight-enter-booth',
          label: 'Audit the rail record in the control booth',
          nextNodeId: 'encore-control-booth',
          availableWhen: [
            counterweightScenario,
            { type: 'evidenceDiscovered', evidenceId: 'encore-safety-tag' },
            { type: 'evidenceExamined', evidenceId: 'encore-counterweight-gap' },
          ],
        },
      ],
    },
    {
      id: 'encore-control-booth',
      type: 'visualScene',
      chapter: 'Theatre investigation',
      title: 'Calder Theatre control booth',
      locationId: 'encore-control-booth-location',
      backgroundAssetId: 'encore-scene-booth',
      requiredDiscoveryIdsByScenario: {
        'override-coverup': [
          'encore-cue-console-history',
          'encore-torn-cue-strip',
          'encore-prompt-book-page',
        ],
        'moved-mark': [
          'encore-cue-console-history',
          'encore-rehearsal-photo',
          'encore-current-stage-photo',
        ],
        'counterweight-fraud': [
          'encore-cue-console-history',
          'encore-signed-manifest',
          'encore-current-rail-photo',
        ],
      },
      objects: [
        {
          id: 'encore-cue-console',
          label: 'Cue console history',
          accessibilityDescription: 'The illuminated console command history.',
          anchor: { x: 0.01, y: 0.58, width: 0.38, height: 0.32 },
          affordance: 'pulse',
          interaction: 'inspect',
          effects: [
            { type: 'discoverEvidence', evidenceId: 'encore-cue-console-history' },
          ],
        },
        {
          id: 'encore-booth-sight-line',
          label: 'Booth sight line',
          accessibilityDescription: 'The control-booth window looking over the stage.',
          anchor: { x: 0, y: 0.04, width: 0.62, height: 0.42 },
          affordance: 'edge',
          interaction: 'inspect',
          effects: [
            { type: 'discoverEvidence', evidenceId: 'encore-booth-sight-line' },
          ],
        },
        {
          id: 'encore-torn-cue-strip',
          label: 'Torn cue strip',
          accessibilityDescription: 'A torn handwritten strip on the booth floor.',
          anchor: { x: 0.49, y: 0.68, width: 0.18, height: 0.14 },
          affordance: 'edge',
          interaction: 'collect',
          availableWhen: [overrideScenario],
          effects: [
            { type: 'discoverEvidence', evidenceId: 'encore-torn-cue-strip' },
          ],
        },
        {
          id: 'encore-prompt-book',
          label: 'Prompt-book page',
          accessibilityDescription: 'An open prompt book with a torn gap between cues.',
          anchor: { x: 0.43, y: 0.49, width: 0.33, height: 0.17 },
          affordance: 'edge',
          interaction: 'inspect',
          availableWhen: [overrideScenario],
          effects: [
            { type: 'discoverEvidence', evidenceId: 'encore-prompt-book-page' },
          ],
        },
        {
          id: 'encore-rehearsal-photo',
          label: 'Signed rehearsal photograph',
          accessibilityDescription:
            'A signed photograph of Celeste’s rehearsal blocking.',
          anchor: { x: 0.74, y: 0.02, width: 0.25, height: 0.21 },
          affordance: 'edge',
          interaction: 'inspect',
          availableWhen: [movedMarkScenario],
          effects: [
            { type: 'discoverEvidence', evidenceId: 'encore-rehearsal-photo' },
          ],
        },
        {
          id: 'encore-current-stage-photo',
          label: 'Current stage photograph',
          accessibilityDescription:
            'A monitor still showing Celeste’s 20:46 encore position.',
          anchor: { x: 0.6, y: 0.35, width: 0.31, height: 0.2 },
          affordance: 'edge',
          interaction: 'inspect',
          availableWhen: [movedMarkScenario],
          effects: [
            {
              type: 'discoverEvidence',
              evidenceId: 'encore-current-stage-photo',
            },
          ],
        },
        {
          id: 'encore-signed-manifest',
          label: 'Signed weight manifest',
          accessibilityDescription:
            'The approved LX-3 counterweight plan on the fly desk.',
          anchor: { x: 0.65, y: 0.69, width: 0.32, height: 0.28 },
          affordance: 'edge',
          interaction: 'inspect',
          availableWhen: [counterweightScenario],
          effects: [
            { type: 'discoverEvidence', evidenceId: 'encore-signed-manifest' },
          ],
        },
        {
          id: 'encore-current-rail-photo',
          label: 'Current rail photograph',
          accessibilityDescription:
            'The numbered post-incident photograph of the LX-3 rail.',
          anchor: { x: 0.66, y: 0.2, width: 0.33, height: 0.23 },
          affordance: 'edge',
          interaction: 'inspect',
          availableWhen: [counterweightScenario],
          effects: [
            {
              type: 'discoverEvidence',
              evidenceId: 'encore-current-rail-photo',
            },
          ],
        },
      ],
      transitions: [
        {
          id: 'encore-restore-cue',
          label: 'Restore the removed cue',
          nextNodeId: 'encore-override-puzzle',
          availableWhen: [
            overrideScenario,
            { type: 'evidenceDiscovered', evidenceId: 'encore-cue-console-history' },
            { type: 'evidenceDiscovered', evidenceId: 'encore-torn-cue-strip' },
            { type: 'evidenceDiscovered', evidenceId: 'encore-prompt-book-page' },
          ],
        },
        {
          id: 'encore-compare-stage-marks',
          label: 'Compare rehearsal with the encore',
          nextNodeId: 'encore-moved-mark-puzzle',
          availableWhen: [
            movedMarkScenario,
            { type: 'evidenceDiscovered', evidenceId: 'encore-cue-console-history' },
            { type: 'evidenceDiscovered', evidenceId: 'encore-rehearsal-photo' },
            { type: 'evidenceDiscovered', evidenceId: 'encore-current-stage-photo' },
          ],
        },
        {
          id: 'encore-audit-counterweights',
          label: 'Compare the manifest with the current rail',
          nextNodeId: 'encore-counterweight-puzzle',
          availableWhen: [
            counterweightScenario,
            { type: 'evidenceDiscovered', evidenceId: 'encore-cue-console-history' },
            { type: 'evidenceDiscovered', evidenceId: 'encore-signed-manifest' },
            { type: 'evidenceDiscovered', evidenceId: 'encore-current-rail-photo' },
          ],
        },
      ],
    },
    {
      id: 'encore-override-puzzle',
      type: 'evidencePuzzle',
      chapter: 'Evidence reconstruction',
      title: 'Restore the removed encore cue',
      availableWhen: [overrideScenario],
      puzzleId: 'encore-align-override-cue',
      puzzleKind: 'alignLayers',
      evidenceId: 'encore-inserted-override-cue',
      fallbackMode: 'stepControls',
      successEffects: [
        { type: 'examineEvidence', evidenceId: 'encore-torn-cue-strip' },
        { type: 'examineEvidence', evidenceId: 'encore-prompt-book-page' },
        { type: 'examineEvidence', evidenceId: 'encore-inserted-override-cue' },
      ],
      transitions: [
        {
          id: 'encore-prepare-trial',
          label: 'Prepare the later-override file',
          nextNodeId: 'encore-strategy',
        },
      ],
    },
    {
      id: 'encore-moved-mark-puzzle',
      type: 'evidencePuzzle',
      chapter: 'Evidence reconstruction',
      title: 'Compare rehearsal with the encore',
      availableWhen: [movedMarkScenario],
      puzzleId: 'encore-align-stage-marks',
      puzzleKind: 'alignLayers',
      evidenceId: 'encore-moved-stage-mark',
      fallbackMode: 'stepControls',
      successEffects: [
        { type: 'examineEvidence', evidenceId: 'encore-rehearsal-photo' },
        { type: 'examineEvidence', evidenceId: 'encore-current-stage-photo' },
        { type: 'examineEvidence', evidenceId: 'encore-moved-stage-mark' },
      ],
      transitions: [
        {
          id: 'encore-prepare-mark-trial',
          label: 'Prepare the moved-position file',
          nextNodeId: 'encore-strategy',
        },
      ],
    },
    {
      id: 'encore-counterweight-puzzle',
      type: 'evidencePuzzle',
      chapter: 'Evidence reconstruction',
      title: 'Audit the LX-3 counterweights',
      availableWhen: [counterweightScenario],
      puzzleId: 'encore-align-counterweights',
      puzzleKind: 'alignLayers',
      evidenceId: 'encore-missing-counterweight',
      fallbackMode: 'stepControls',
      successEffects: [
        { type: 'examineEvidence', evidenceId: 'encore-signed-manifest' },
        { type: 'examineEvidence', evidenceId: 'encore-current-rail-photo' },
        { type: 'examineEvidence', evidenceId: 'encore-missing-counterweight' },
      ],
      transitions: [
        {
          id: 'encore-prepare-weight-trial',
          label: 'Prepare the missing-weight file',
          nextNodeId: 'encore-strategy',
        },
      ],
    },
    {
      id: 'encore-strategy',
      type: 'resourceDecision',
      chapter: 'Trial preparation',
      title: 'Pack the later-override file',
      decisions: [
        {
          id: 'encore-pack-override-file',
          label: 'Prepare the later-override proof',
          description:
            'Put the 18:00 tag, later cable trace and restored cue into one readable sequence.',
          availableWhen: [overrideScenario],
          effects: [
            { type: 'setFlag', key: 'encoreFilePrepared', value: true },
            { type: 'changeActions', amount: -1 },
          ],
          nextNodeId: 'encore-ruth-testimony',
        },
        {
          id: 'encore-pack-moved-mark-file',
          label: 'Prepare the moved-position proof',
          description:
            'Put the 18:00 tag, clean doubled tape and aligned photographs into one readable sequence.',
          availableWhen: [movedMarkScenario],
          effects: [
            { type: 'setFlag', key: 'encoreFilePrepared', value: true },
            { type: 'changeActions', amount: -1 },
          ],
          nextNodeId: 'encore-ruth-testimony',
        },
        {
          id: 'encore-pack-counterweight-file',
          label: 'Prepare the missing-weight proof',
          description:
            'Put the 18:00 tag, clean rail gap and manifest comparison into one readable sequence.',
          availableWhen: [counterweightScenario],
          effects: [
            { type: 'setFlag', key: 'encoreFilePrepared', value: true },
            { type: 'changeActions', amount: -1 },
          ],
          nextNodeId: 'encore-ruth-testimony',
        },
      ],
    },
    {
      id: 'encore-ruth-testimony',
      type: 'testimony',
      chapter: 'First cross-examination',
      title: 'What changed after the check',
      witnessIds: ['calder'],
      statementIds: [
        'encore-ruth-safety-claim',
        'encore-ruth-no-change-claim',
        'encore-ruth-tool-claim',
      ],
      contradictionRuleIds: [
        'encore-post-inspection-change',
        'encore-moved-mark-post-inspection-change',
        'encore-counterweight-post-inspection-change',
      ],
      failedPresentationEffects: [
        { type: 'changeCredibility', amount: -20 },
      ],
      transitions: [
        {
          id: 'encore-rest-after-ruth',
          label: 'End questioning before identifying the later operator',
          nextNodeId: 'encore-verdict',
        },
      ],
    },
    {
      id: 'encore-mara-testimony',
      type: 'testimony',
      chapter: 'Second cross-examination',
      title: 'Who ordered the override',
      availableWhen: [overrideScenario],
      witnessIds: ['venn'],
      statementIds: [
        'encore-mara-stop-claim',
        'encore-mara-override-claim',
        'encore-mara-devon-claim',
      ],
      contradictionRuleIds: ['encore-inserted-override-contradiction'],
      failedPresentationEffects: [
        { type: 'changeCredibility', amount: -20 },
      ],
      transitions: [
        {
          id: 'encore-rest-after-mara',
          label: 'End questioning without proving the override author',
          nextNodeId: 'encore-verdict',
        },
      ],
    },
    {
      id: 'encore-leo-testimony',
      type: 'testimony',
      chapter: 'Second cross-examination',
      title: 'Who moved Celeste’s mark',
      availableWhen: [movedMarkScenario],
      witnessIds: ['ash'],
      statementIds: [
        'encore-leo-blocking-claim',
        'encore-leo-mark-claim',
        'encore-leo-corridor-claim',
      ],
      contradictionRuleIds: ['encore-moved-mark-contradiction'],
      failedPresentationEffects: [
        { type: 'changeCredibility', amount: -20 },
      ],
      transitions: [
        {
          id: 'encore-rest-after-leo',
          label: 'End questioning without proving who moved the mark',
          nextNodeId: 'encore-verdict',
        },
      ],
    },
    {
      id: 'encore-adrian-testimony',
      type: 'testimony',
      chapter: 'Second cross-examination',
      title: 'Who controlled the missing weight',
      availableWhen: [counterweightScenario],
      witnessIds: ['cross'],
      statementIds: [
        'encore-adrian-manifest-claim',
        'encore-adrian-curtain-claim',
        'encore-adrian-finance-claim',
      ],
      contradictionRuleIds: ['encore-missing-counterweight-contradiction'],
      failedPresentationEffects: [
        { type: 'changeCredibility', amount: -20 },
      ],
      transitions: [
        {
          id: 'encore-rest-after-adrian',
          label: 'End questioning without proving who removed the weight',
          nextNodeId: 'encore-verdict',
        },
      ],
    },
    {
      id: 'encore-reconstruction',
      type: 'argument',
      chapter: 'Closing reconstruction',
      title: 'Rebuild the dangerous encore',
      minimumLinks: 3,
      propositions: [
        { id: 'encore-proposition-later-change', label: 'The stage changed after 18:00' },
        { id: 'encore-proposition-hidden-cue', label: 'An override cue was removed' },
        { id: 'encore-proposition-mara-control', label: 'Mara controlled the emergency cue' },
        { id: 'encore-proposition-tool-misdirection', label: 'The tool did not identify the operator' },
        { id: 'encore-mark-proposition-later-change', label: 'The floor mark changed after 18:00' },
        { id: 'encore-mark-proposition-comparison', label: 'The old and new marks do not overlap' },
        { id: 'encore-mark-proposition-leo-control', label: 'Leo controlled the glow-tape reset' },
        { id: 'encore-mark-proposition-intent', label: 'The moved mark placed Celeste under LX-3' },
        { id: 'encore-weight-proposition-later-change', label: 'A counterweight disappeared after 18:00' },
        { id: 'encore-weight-proposition-comparison', label: 'The current rail contradicts the manifest' },
        { id: 'encore-weight-proposition-adrian-control', label: 'Adrian controlled the locked weights' },
        { id: 'encore-weight-proposition-misdirection', label: 'The tool did not explain the missing block' },
      ],
      slots: [
        { id: 'encore-slot-later-change', label: 'Establish the later change' },
        { id: 'encore-slot-hidden-cue', label: 'Restore the command' },
        { id: 'encore-slot-mara-control', label: 'Identify control' },
        { id: 'encore-slot-tool-misdirection', label: 'Answer the planted tool' },
        { id: 'encore-mark-slot-later-change', label: 'Date the clean glow tape' },
        { id: 'encore-mark-slot-comparison', label: 'Compare the floor marks' },
        { id: 'encore-mark-slot-leo-control', label: 'Identify who reset the tape' },
        { id: 'encore-mark-slot-intent', label: 'Connect the mark to the impact path' },
        { id: 'encore-weight-slot-later-change', label: 'Date the empty rail slot' },
        { id: 'encore-weight-slot-comparison', label: 'Audit manifest against rail' },
        { id: 'encore-weight-slot-adrian-control', label: 'Identify who held the rail key' },
        { id: 'encore-weight-slot-misdirection', label: 'Separate the tool from the weight' },
      ],
      validLinks: [
        {
          id: 'encore-link-later-change',
          slotId: 'encore-slot-later-change',
          propositionId: 'encore-proposition-later-change',
          evidenceIds: ['encore-safety-tag', 'encore-manual-override-trace'],
          availableWhen: [overrideScenario],
        },
        {
          id: 'encore-link-hidden-cue',
          slotId: 'encore-slot-hidden-cue',
          propositionId: 'encore-proposition-hidden-cue',
          evidenceIds: ['encore-inserted-override-cue', 'encore-cue-console-history'],
          availableWhen: [overrideScenario],
        },
        {
          id: 'encore-link-mara-control',
          slotId: 'encore-slot-mara-control',
          propositionId: 'encore-proposition-mara-control',
          evidenceIds: ['encore-prompt-book-page', 'encore-inserted-override-cue'],
          availableWhen: [overrideScenario],
        },
        {
          id: 'encore-link-tool-misdirection',
          slotId: 'encore-slot-tool-misdirection',
          propositionId: 'encore-proposition-tool-misdirection',
          evidenceIds: ['encore-red-tool', 'encore-booth-sight-line'],
          availableWhen: [overrideScenario],
        },
        {
          id: 'encore-mark-link-later-change',
          slotId: 'encore-mark-slot-later-change',
          propositionId: 'encore-mark-proposition-later-change',
          evidenceIds: ['encore-safety-tag', 'encore-doubled-stage-mark'],
          availableWhen: [movedMarkScenario],
        },
        {
          id: 'encore-mark-link-comparison',
          slotId: 'encore-mark-slot-comparison',
          propositionId: 'encore-mark-proposition-comparison',
          evidenceIds: ['encore-rehearsal-photo', 'encore-moved-stage-mark'],
          availableWhen: [movedMarkScenario],
        },
        {
          id: 'encore-mark-link-leo-control',
          slotId: 'encore-mark-slot-leo-control',
          propositionId: 'encore-mark-proposition-leo-control',
          evidenceIds: ['encore-rehearsal-photo', 'encore-moved-stage-mark'],
          availableWhen: [movedMarkScenario],
        },
        {
          id: 'encore-mark-link-intent',
          slotId: 'encore-mark-slot-intent',
          propositionId: 'encore-mark-proposition-intent',
          evidenceIds: ['encore-incident-geometry', 'encore-moved-stage-mark'],
          availableWhen: [movedMarkScenario],
        },
        {
          id: 'encore-weight-link-later-change',
          slotId: 'encore-weight-slot-later-change',
          propositionId: 'encore-weight-proposition-later-change',
          evidenceIds: ['encore-safety-tag', 'encore-counterweight-gap'],
          availableWhen: [counterweightScenario],
        },
        {
          id: 'encore-weight-link-comparison',
          slotId: 'encore-weight-slot-comparison',
          propositionId: 'encore-weight-proposition-comparison',
          evidenceIds: ['encore-signed-manifest', 'encore-missing-counterweight'],
          availableWhen: [counterweightScenario],
        },
        {
          id: 'encore-weight-link-adrian-control',
          slotId: 'encore-weight-slot-adrian-control',
          propositionId: 'encore-weight-proposition-adrian-control',
          evidenceIds: ['encore-signed-manifest', 'encore-missing-counterweight'],
          availableWhen: [counterweightScenario],
        },
        {
          id: 'encore-weight-link-misdirection',
          slotId: 'encore-weight-slot-misdirection',
          propositionId: 'encore-weight-proposition-misdirection',
          evidenceIds: ['encore-red-tool', 'encore-counterweight-gap'],
          availableWhen: [counterweightScenario],
        },
      ],
      transitions: [
        {
          id: 'encore-present-closing',
          label: 'Ask for Devon’s verdict',
          nextNodeId: 'encore-verdict',
        },
      ],
    },
    {
      id: 'encore-verdict',
      type: 'verdict',
      chapter: 'Verdict',
      title: 'The court decides Devon’s case',
    },
  ],
  outcomes: [
    {
      id: 'encore-override-master',
      rank: 120,
      category: 'acquittal',
      conditions: [
        overrideScenario,
        { type: 'argumentLinksAtLeast', value: 5 },
      ],
      title: 'Master Advocate · Full exposure',
      summary:
        'Devon is cleared and Mara’s complete method is exposed. You proved the safe 18:00 state, later override, restored live cue, her control of the prompt book and why the planted tool could not identify Devon.',
      endingAssetId: 'encore-ending-acquittal',
    },
    {
      id: 'encore-override-acquittal',
      rank: 100,
      category: 'acquittal',
      conditions: [
        overrideScenario,
        {
          type: 'contradictionExposed',
          contradictionId: 'encore-post-inspection-change',
        },
        {
          type: 'contradictionExposed',
          contradictionId: 'encore-inserted-override-contradiction',
        },
        { type: 'argumentLinksAtLeast', value: 4 },
        { type: 'evidenceAdmitted', evidenceId: 'encore-inserted-override-cue' },
        { type: 'credibilityAtLeast', value: 1 },
      ],
      title: 'Devon is cleared',
      summary:
        'You proved the rig was safe at six and Mara inserted the later LX-3 override into the live encore. Devon walks free, although part of the planted-tool story remains unresolved.',
      endingAssetId: 'encore-ending-acquittal',
    },
    {
      id: 'encore-override-mistrial',
      rank: 50,
      category: 'mistrial',
      conditions: [
        overrideScenario,
        {
          type: 'contradictionExposed',
          contradictionId: 'encore-post-inspection-change',
        },
        {
          type: 'contradictionExposed',
          contradictionId: 'encore-inserted-override-contradiction',
        },
        { type: 'argumentLinksAtLeast', value: 3 },
        { type: 'credibilityAtLeast', value: 1 },
      ],
      title: 'The case must be reheard',
      summary:
        'You broke both witness stories and exposed the override, but stopped before explaining why Devon’s tool did not identify the operator.',
      endingAssetId: 'encore-ending-mistrial',
    },
    {
      id: 'encore-mark-master',
      rank: 120,
      category: 'acquittal',
      conditions: [
        movedMarkScenario,
        { type: 'argumentLinksAtLeast', value: 5 },
      ],
      title: 'Master Advocate · Full exposure',
      summary:
        'Devon is cleared and Leo’s complete setup is exposed. You dated the moved tape, aligned Celeste’s two positions, connected Leo’s admitted reset to LX-3 and dismantled the planted-tool accusation.',
      endingAssetId: 'encore-ending-acquittal',
    },
    {
      id: 'encore-mark-acquittal',
      rank: 100,
      category: 'acquittal',
      conditions: [
        movedMarkScenario,
        {
          type: 'contradictionExposed',
          contradictionId: 'encore-moved-mark-post-inspection-change',
        },
        {
          type: 'contradictionExposed',
          contradictionId: 'encore-moved-mark-contradiction',
        },
        { type: 'argumentLinksAtLeast', value: 4 },
        { type: 'evidenceAdmitted', evidenceId: 'encore-moved-stage-mark' },
        { type: 'credibilityAtLeast', value: 1 },
      ],
      title: 'Devon is cleared',
      summary:
        'You proved Leo moved Celeste’s mark after the safe inspection and placed her beneath LX-3. Devon walks free, although the tool’s exact placement remains unresolved.',
      endingAssetId: 'encore-ending-acquittal',
    },
    {
      id: 'encore-mark-mistrial',
      rank: 50,
      category: 'mistrial',
      conditions: [
        movedMarkScenario,
        {
          type: 'contradictionExposed',
          contradictionId: 'encore-moved-mark-post-inspection-change',
        },
        {
          type: 'contradictionExposed',
          contradictionId: 'encore-moved-mark-contradiction',
        },
        { type: 'argumentLinksAtLeast', value: 3 },
        { type: 'credibilityAtLeast', value: 1 },
      ],
      title: 'The case must be reheard',
      summary:
        'You exposed the moved mark and Leo’s control, but stopped before completing how that position caused the impact.',
      endingAssetId: 'encore-ending-mistrial',
    },
    {
      id: 'encore-weight-master',
      rank: 120,
      category: 'acquittal',
      conditions: [
        counterweightScenario,
        { type: 'argumentLinksAtLeast', value: 5 },
      ],
      title: 'Master Advocate · Full exposure',
      summary:
        'Devon is cleared and Adrian’s complete rail fraud is exposed. You dated the missing block, proved the locked manifest mismatch, connected Adrian’s control and dismantled the planted-tool accusation.',
      endingAssetId: 'encore-ending-acquittal',
    },
    {
      id: 'encore-weight-acquittal',
      rank: 100,
      category: 'acquittal',
      conditions: [
        counterweightScenario,
        {
          type: 'contradictionExposed',
          contradictionId: 'encore-counterweight-post-inspection-change',
        },
        {
          type: 'contradictionExposed',
          contradictionId: 'encore-missing-counterweight-contradiction',
        },
        { type: 'argumentLinksAtLeast', value: 4 },
        {
          type: 'evidenceAdmitted',
          evidenceId: 'encore-missing-counterweight',
        },
        { type: 'credibilityAtLeast', value: 1 },
      ],
      title: 'Devon is cleared',
      summary:
        'You proved Adrian removed the eight-kilogram block after Devon’s safe check and controlled the locked rail discrepancy. Devon walks free, although the tool’s exact placement remains unresolved.',
      endingAssetId: 'encore-ending-acquittal',
    },
    {
      id: 'encore-weight-mistrial',
      rank: 50,
      category: 'mistrial',
      conditions: [
        counterweightScenario,
        {
          type: 'contradictionExposed',
          contradictionId: 'encore-counterweight-post-inspection-change',
        },
        {
          type: 'contradictionExposed',
          contradictionId: 'encore-missing-counterweight-contradiction',
        },
        { type: 'argumentLinksAtLeast', value: 3 },
        { type: 'credibilityAtLeast', value: 1 },
      ],
      title: 'The case must be reheard',
      summary:
        'You exposed the missing weight and Adrian’s control, but stopped before fully separating Devon’s tool from the locked rail.',
      endingAssetId: 'encore-ending-mistrial',
    },
    {
      id: 'encore-conviction',
      rank: 0,
      category: 'conviction',
      conditions: [],
      title: 'Devon is convicted',
      summary:
        'The later intervention was not fully proved. Devon’s signed check and unexplained tool remain the court’s strongest account.',
      endingAssetId: 'encore-ending-conviction',
    },
  ],
};
