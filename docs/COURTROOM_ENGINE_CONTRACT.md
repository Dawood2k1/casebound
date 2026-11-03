# Courtroom engine contract

Status: Stage 2 runtime contract  
Purpose: prevent case logic from being hard-coded inside screens

## Governing rule

The seed chooses the hidden scenario. Player actions mutate proof and courtroom
state. The verdict resolver evaluates that state.

```text
Case template + seed
        ↓
Validated scenario package
        ↓
Hidden truth and configured scene
        ↓
Player actions and discovered proof
        ↓
Branch graph
        ↓
Verdict resolver
```

## Top-level case definition

```ts
type CourtroomCase = {
  id: string;
  title: string;
  subtitle: string;
  description: string;
  durationMinutes: number;
  difficulty: 'Introductory' | 'Intermediate' | 'Advanced';
  characters: CharacterDefinition[];
  locations: LocationDefinition[];
  evidence: EvidenceDefinition[];
  scenarioPackages: ScenarioPackage[];
  statements: TestimonyStatement[];
  contradictionRules: ContradictionRule[];
  nodes: CaseNode[];
  outcomes: OutcomeDefinition[];
  startNodeId: string;
};
```

Screens receive a `CaseNode`; they do not contain case-specific culprit,
evidence or ending logic.

## Validated scenario package

```ts
type ScenarioPackage = {
  id: string;
  weight: number;
  culpritId: string;
  motiveId: string;
  methodId: string;
  activeWitnessIds: string[];
  evidencePlacements: EvidencePlacement[];
  visualOverrides: VisualOverride[];
  testimonyStatementIds: string[];
  contradictionRuleIds: string[];
  puzzleParameters: Record<string, number | string | boolean>;
  requiredTruthFlags: string[];
};
```

A package is an authored coherent solution. The engine may shuffle compatible
presentation details inside it, but it may not combine arbitrary culprit,
motive and contradiction values from different packages.

## Case nodes

```ts
type CaseNode =
  | NarrativeNode
  | LocationChoiceNode
  | VisualSceneNode
  | EvidencePuzzleNode
  | TestimonyNode
  | ArgumentNode
  | ResourceDecisionNode
  | VerdictNode;
```

Common node fields:

```ts
type NodeBase = {
  id: string;
  chapter: string;
  title: string;
  availableWhen?: Condition[];
  enterEffects?: Effect[];
  transitions?: Transition[];
};
```

### Visual scene node

```ts
type VisualSceneNode = NodeBase & {
  type: 'visualScene';
  locationId: string;
  backgroundAssetId: string;
  objects: SceneObject[];
  requiredDiscoveryIdsByScenario: Record<string, string[]>;
};
```

Scene objects use relative coordinates so layouts can scale:

```ts
type SceneObject = {
  id: string;
  assetId?: string;
  label: string;
  accessibilityDescription: string;
  anchor: { x: number; y: number; width: number; height: number };
  affordance: 'pulse' | 'edge' | 'motion' | 'none';
  interaction: 'inspect' | 'move' | 'open' | 'collect' | 'startPuzzle';
  availableWhen?: Condition[];
  effects: Effect[];
};
```

### Evidence puzzle node

```ts
type EvidencePuzzleNode = NodeBase & {
  type: 'evidencePuzzle';
  puzzleId: string;
  puzzleKind:
    | 'alignLayers'
    | 'reconstruct'
    | 'scrubTimeline'
    | 'revealSurface'
    | 'rotateMatch';
  evidenceId: string;
  successEffects: Effect[];
  fallbackMode: 'selectTarget' | 'stepControls' | 'slider';
};
```

### Testimony node

```ts
type TestimonyNode = NodeBase & {
  type: 'testimony';
  witnessIds: string[];
  statementIds: string[];
  contradictionRuleIds: string[];
  failedPresentationEffects: Effect[];
};

type TestimonyStatement = {
  id: string;
  speakerId: string;
  text: string;
  pressedText: string;
  tags: string[];
  availableWhen?: Condition[];
  pressEffects?: Effect[];
};
```

### Contradiction rule

```ts
type ContradictionRule = {
  id: string;
  statementId: string;
  acceptedEvidenceIds: string[];
  availableWhen?: Condition[];
  requires?: Condition[];
  successEffects: Effect[];
  successNextNodeId: string;
};
```

The rule validates a relationship between an object and a claim. The UI never
asks the player to pick the relationship from a textual answer list.

### Argument node

```ts
type ArgumentNode = NodeBase & {
  type: 'argument';
  propositions: PropositionDefinition[];
  slots: ArgumentSlot[];
  validLinks: ArgumentLink[];
  minimumLinks: number;
};
```

## Evidence model

```ts
type EvidenceDefinition = {
  id: string;
  title: string;
  summary: string;
  imageAssetId: string;
  provenance: string;
  tags: string[];
  reliability: 'unverified' | 'supported' | 'verified';
  admissibility:
    | { status: 'admissible' }
    | { status: 'conditional'; requirementFlag: string }
    | { status: 'inadmissible'; reason: string };
};
```

Evidence state is separate from its definition:

```ts
type EvidenceState = {
  discovered: boolean;
  examined: boolean;
  admitted: boolean;
  rejected: boolean;
  sourceNodeId?: string;
};
```

## Player state

```ts
type CourtroomProgress = {
  caseId: string;
  seed: number;
  scenarioPackageId: string;
  currentNodeId: string;
  visitedNodeIds: string[];
  evidenceStateById: Record<string, EvidenceState>;
  completedPuzzleIds: string[];
  pressedStatementIds: string[];
  exposedContradictionIds: string[];
  completedArgumentLinkIds: string[];
  credibility: number;
  investigationActions: number;
  flags: Record<string, boolean | number | string>;
  decisionHistory: DecisionRecord[];
  startedAt: string;
  completedAt?: string;
  outcomeId?: string;
};
```

Every consequential decision is recorded so the result screen and report can
explain why an ending occurred.

## Conditions and effects

Branch logic must be data-safe and serialisable. Case data cannot contain
arbitrary executable functions.

```ts
type Condition =
  | { type: 'flagEquals'; key: string; value: boolean | number | string }
  | { type: 'scenarioPackageIs'; scenarioPackageId: string }
  | { type: 'evidenceDiscovered'; evidenceId: string }
  | { type: 'evidenceExamined'; evidenceId: string }
  | { type: 'evidenceAdmitted'; evidenceId: string }
  | { type: 'credibilityAtLeast'; value: number }
  | { type: 'actionsAtLeast'; value: number }
  | { type: 'contradictionExposed'; contradictionId: string }
  | { type: 'argumentLinksAtLeast'; value: number };

type Effect =
  | { type: 'setFlag'; key: string; value: boolean | number | string }
  | { type: 'discoverEvidence'; evidenceId: string }
  | { type: 'examineEvidence'; evidenceId: string }
  | { type: 'admitEvidence'; evidenceId: string }
  | { type: 'rejectEvidence'; evidenceId: string }
  | { type: 'changeCredibility'; amount: number }
  | { type: 'changeActions'; amount: number }
  | { type: 'exposeContradiction'; contradictionId: string };
```

## Verdict resolver

Outcomes use ordered, explicit conditions:

```ts
type OutcomeDefinition = {
  id: string;
  rank: number;
  category:
    | 'acquittal'
    | 'dismissal'
    | 'mistrial'
    | 'negotiated'
    | 'conviction';
  conditions: Condition[];
  title: string;
  summary: string;
  endingAssetId: string;
};
```

The resolver checks highest-priority eligible outcomes first. A case definition
must include a final fallback outcome so resolution can never return undefined.

## Determinism boundary

Seeded:

- scenario package selection;
- compatible evidence placement;
- puzzle parameters;
- optional dialogue;
- safe presentation order.

Not seeded:

- player decisions;
- accessibility mode;
- elapsed real time unless the case explicitly uses it;
- device availability;
- outcome after player state is known.

Replaying the same seed and action history must reproduce the same result.

## Engine validation requirements

Before a case can be marked playable, automated validation must prove:

1. IDs are unique.
2. Every referenced character, location, asset and evidence item exists.
3. Every node transition reaches an existing node.
4. Every scenario package has at least one reachable complete path.
5. Every contradiction targets an existing statement and evidence item.
6. Every scenario package has at least one possible non-conviction ending.
7. The fallback conviction ending is always resolvable.
8. No required evidence is available only after the node that requires it.
9. Every gesture puzzle defines an accessible fallback.
10. Same seed plus same decisions is deterministic.
11. A batch of representative seeds contains only validated package IDs.
12. No branch traps the player without transition, verdict or explicit retry.

## Migration strategy

The courtroom engine will be added beside the current engine:

```text
src/
├── courtroom/
│   ├── engine.js
│   ├── types.js
│   ├── validation.js
│   └── data/
│       └── firstObjection.js
└── existing Casebound implementation
```

The home screen will not point to the courtroom flow until Case 1 passes the
vertical-slice acceptance gate. This provides a working rollback path without
destructive rewrites.
