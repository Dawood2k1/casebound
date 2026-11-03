/**
 * Module: src/courtroom/types.js
 *
 * Declares the shared JavaScript vocabulary understood by case validation and renderers.
 * Runtime validation, rather than TypeScript, protects the data-driven contract.
 */
/**
 * Shared courtroom vocabulary.
 *
 * These are normal JavaScript constants, not TypeScript types. The case
 * validator checks the actual object structure at runtime.
 */
export const COURTROOM_DIFFICULTIES = Object.freeze([
  'Introductory',
  'Intermediate',
  'Advanced',
]);

export const OUTCOME_CATEGORIES = Object.freeze([
  'acquittal',
  'dismissal',
  'mistrial',
  'negotiated',
  'conviction',
]);

export const COURTROOM_NODE_TYPES = Object.freeze([
  'narrative',
  'locationChoice',
  'visualScene',
  'evidencePuzzle',
  'testimony',
  'argument',
  'resourceDecision',
  'verdict',
]);

export const CONDITION_TYPES = Object.freeze([
  'flagEquals',
  'scenarioPackageIs',
  'evidenceDiscovered',
  'evidenceExamined',
  'evidenceAdmitted',
  'credibilityAtLeast',
  'actionsAtLeast',
  'contradictionExposed',
  'argumentLinksAtLeast',
]);

export const EFFECT_TYPES = Object.freeze([
  'setFlag',
  'discoverEvidence',
  'examineEvidence',
  'admitEvidence',
  'rejectEvidence',
  'changeCredibility',
  'changeActions',
  'exposeContradiction',
]);

export const PUZZLE_TYPES = Object.freeze([
  'alignLayers',
  'reconstruct',
  'scrubTimeline',
  'revealSurface',
  'rotateMatch',
]);

/**
 * Optional R1 reasoning vocabulary.
 *
 * Keeping the vocabulary in normal JavaScript lets the runtime validator
 * prove case data without introducing TypeScript or coupling shared renderers
 * to one mystery.
 */
export const REASONING_EVIDENCE_ROLES = Object.freeze([
  'essential',
  'supporting',
  'optional',
  'redHerring',
]);

export const REASONING_EVIDENCE_RENDERERS = Object.freeze([
  'interpretRecord',
  'highlightPhrase',
  'documentTarget',
  'linkFacts',
  'scrubTimeline',
  'rotateMatch',
]);

export const REASONING_MODULES = Object.freeze([
  'evidence',
  'board',
  'courtroom',
  'reconstruction',
]);

export const REASONING_BOARD_RENDERERS = Object.freeze([
  'connectItems',
  'spatialConnections',
]);

export const REASONING_CONNECTION_RENDERERS = Object.freeze([
  'combineItems',
]);

export const REASONING_COURTROOM_RENDERERS = Object.freeze([
  'buildArgument',
  'breakpointTrial',
]);

export const REASONING_RECONSTRUCTION_RENDERERS = Object.freeze([
  'buildTimeline',
  'liveSimulation',
]);

export const REASONING_RELATIONSHIPS = Object.freeze([
  'doesNotProve',
  'contradicts',
  'happenedLater',
  'sourceUnreliable',
]);

export const REASONING_ARGUMENT_STRENGTHS = Object.freeze([
  'strong',
  'incomplete',
]);

export const REASONING_HYPOTHESIS_EFFECTS = Object.freeze([
  'supports',
  'weakens',
  'excludes',
]);

export const REASONING_CLAIM_STATES = Object.freeze([
  'calm',
  'pressed',
  'cornered',
]);
