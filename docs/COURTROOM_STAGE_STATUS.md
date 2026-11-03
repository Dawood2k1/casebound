# Courtroom migration status

Last updated: 31 July 2026

Historical checkpoint snapshot: retained to evidence the staged generic-player
refactor. It is not the release-status document. See `README.md` and
`TESTING.md` for the final two-case application and current verification gate.

## Current runtime

The Expo application now opens with a prominent playable courtroom case:
Casebound: Burden of Proof — The First Objection. Its complete seven-phase
vertical slice is powered by the isolated Stage 2 engine.

The former physical/mapped-space prototype has been removed from the active
runtime, navigation, dependency set and exported asset bundle.

Generic-player checkpoint 2 is complete: navigation now supplies a registered
case ID, the case registry owns the definition and save key, and the reusable
session hook no longer imports Case 1.

Generic-player checkpoint 3 is also complete: the registered definition is
passed through an explicit phase renderer into all seven active phases. The
shared player screen no longer imports the Case 1 definition. Case-specific
puzzle and reconstruction values were then extracted during checkpoint 5.

Generic-player checkpoint 4 is complete: Case 1 now owns the six investigation
hotspots, inspection copy, close-up focus, reveal dependencies, artifact
values and clue links. The shared inspection UI renders supplied definitions,
and validation rejects missing or inconsistent scene, object, evidence and
hotspot references.

Generic-player checkpoint 5 is complete: puzzle components are selected by
`puzzleKind`, reconstruction is selected through a renderer registry, and Case
1 supplies all frames, rotations, stages, overlays, success rules and seeded
scenario presentation. The shared player contains no named-character or
seeded-scenario branches. The remaining checkpoint is proof with a second,
developer-only fixture definition.

## Completed deliverables

- `COURTROOM_BLUEPRINT.md` - product, interaction and visual rules.
- `COURTROOM_ENGINE_CONTRACT.md` - reusable procedural and branching schema.
- `CASE_01_FIRST_OBJECTION.md` - complete introductory case with two seeded
  truths and three outcomes.
- `COURTROOM_WIREFRAMES.md` - low-fidelity screen and interaction layouts.
- `src/courtroom/types.js` - readable JavaScript model vocabulary.
- `src/courtroom/engine.js` - deterministic selection, state mutation,
  testimony, argument and verdict functions.
- `src/courtroom/validation.js` - structural, investigation, puzzle,
  reconstruction and reference validation.
- `src/courtroom/data/firstObjection.js` - both coherent seeded versions of
  The First Objection plus briefing, investigation, puzzle, scenario and
  reconstruction presentation packages.
- `scripts/courtroom-test.cjs` - executable success, partial-success, failure,
  penalty, coherence and replay tests.
- `src/courtroom/CourtroomCaseScreen.js` - complete playable vertical slice.
- `src/courtroom/components/CourtroomUI.js` - reusable courtroom layout,
  evidence, status, meter and button components.
- `src/courtroom/components/CourtroomSfx.js` - local action feedback with an
  accessible persisted sound-effects preference.
- `src/courtroom/cases/caseRegistry.js` - registered case definitions and
  isolated per-case save keys.
- `src/courtroom/useCaseSession.js` - case-agnostic local save, restore,
  same-seed replay and new-variation session handling.
- `assets/courtroom/` - original archive artwork, both seeded witness portraits
  and eight short procedural sound effects.

## Decisions now enforced by the playable slice

1. Working title: Casebound: Burden of Proof.
2. Player role: defence lawyer.
3. Default experience: on-screen investigation and courtroom play.
4. Physical scanning: retired from the product.
5. Case generation: validated scenario packages selected by seed.
6. Branching: player action history controls evidence and verdict.
7. Outcomes: winning and losing endings are required.
8. Accessibility: every gesture has an equal non-gesture interaction.
9. Content target: two complete cases, third case after quality gates.
10. Migration: courtroom mode is the complete active product.
11. Source preference: new courtroom code uses JavaScript and JSX.
12. Story delivery: short tap-paced dialogue and visual state changes; no
    voice narration.
13. Audio: optional action-linked sound effects, never required information.

## Deferred, not forgotten

- final title and branding;
- final human confirmation of generated artwork and sound effects;
- Case 2 and Case 3 detailed scripts;
- formal report writing;
- Expo submission link.

## Stage 2 verification

- The JavaScript application passes the automated source-syntax check.
- The new courtroom JavaScript passes syntax/transpilation checks.
- Active courtroom UI contract tests pass.
- Courtroom definition validation passes.
- Both scenario packages reach acquittal through their own evidence chains.
- Both packages reach mistrial with an incomplete closing chain.
- The defence can lose by conviction.
- Incorrect evidence presentation reduces credibility.
- Identical seed, actions and timestamps reproduce identical progress.
- Expo SDK 54 dependency compatibility check passes using Expo's bundled
  dependency map.
- Investigation presentation validation covers scene nodes, scene objects,
  clue links, reveal dependencies and hotspot geometry.
- Puzzle/reconstruction validation covers original frame data, rotation
  values, renderer kinds, scenario packages, argument links, overlays and
  stage hotspots.

## Stage 3 verification

- Both hidden scenario packages are rendered by the same UI.
- The archive uses tappable scene hotspots plus a scene-navigator alternative.
- Timeline scrubbing and seal rotation include precise button alternatives.
- Testimony supports swiping plus previous/next controls.
- Evidence is placed against an exact statement rather than selected as an
  answer.
- The argument board uses select-then-slot evidence manipulation.
- Acquittal, mistrial and conviction result screens explain the player state.
- Courtroom progress saves locally and can resume after relaunch.
- Same-seed replay and new seeded variation are available from the verdict.
- Existing engine and field-mode tests pass.
- The automated JavaScript source-syntax check passes.
- Expo SDK 54 local dependency validation passes.
- Android and iOS production exports pass.

## Stage 4 entry gate

Stage 4 begins only after The First Objection is played on Expo Go on a real
phone. The device pass must check both hidden witness versions, hotspot
alignment, sound-effect levels and persistence, drag/swipe comfort,
narrow-screen layout and every ending. Corrections to this slice come before
Case 2 is added.
