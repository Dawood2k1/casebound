# Testing

Casebound combines deterministic engine tests, source/UI contract tests,
rendered React Native interaction tests and manual phone-width walkthroughs.
The checks cover the two released cases and all five seeded scenario packages.

## Complete automated gate

Run:

```bash
npm run verify
```

This command performs three independent checks:

1. `npm run check:js` parses every authored JavaScript module and rejects
   project-authored TypeScript source;
2. Expo ESLint runs with zero warnings permitted;
3. `npm test` runs the engine, active UI, cloud and rendered interaction suites.

Expo configuration and dependency compatibility are checked separately:

```bash
npx expo-doctor --verbose
```

## Engine and case-definition coverage

The standalone engine suite verifies:

- valid graph structure and every cross-reference in both case definitions;
- deterministic replay from a seed and coherent isolation of all five scenario
  packages;
- evidence discovery, observations, player-created conclusions and admissible
  courtroom arguments;
- witness selection, contradiction state and judge-confidence changes;
- ordered reconstructions, single- and multi-finding proof links and early
  filing outcomes;
- acquittal, mistrial and conviction classes;
- invalid case, puzzle, courtroom and reconstruction data is rejected;
- optional cloud failure never changes the authoritative local game state.

## Active UI and cloud contracts

The UI and cloud suites verify:

- Home, case library and generic case routing use registered case IDs;
- shared phase modules contain no direct Case 1 or Case 2 scenario branch;
- released evidence controls are touch-only and do not require sensor or drag
  input;
- scene objects, assets, puzzles, witnesses and proof requirements are supplied
  by validated case data;
- the developer fixture is absent from the production registry;
- sound, animation, haptic and reduced-motion boundaries remain accessible;
- local progress is saved before optional cloud hand-off;
- queued cloud writes survive network failure and retry safely;
- anonymous progress rows remain private, verdict insertion is idempotent and
  the client reads aggregate verdict statistics only;
- phone-width verdict headings shrink before their privacy status pill can
  overflow.

## Rendered React Native tests

`tests/courtroom-interactions.render.test.js` renders the highest-risk touch
surfaces and verifies that a player can:

- connect two raw facts using taps;
- rotate physical evidence with explicit step controls;
- lock a courtroom contradiction and object with earned proof;
- distinguish missing, partial and complete multi-finding reconstruction links.

## Manual release walkthrough

Run `npx expo start --clear` and open the app in Expo Go.

1. Open Home, How to Play, Save & Sync and About, then return to the case
   library.
2. Complete Case 1 through briefing, archive inspection, evidence puzzle,
   evidence board, witness challenge, four-event reconstruction and verdict.
3. Generate a different Case 1 code and confirm its coherent alternate package.
4. Complete Case 2 through both locations, its package-specific comparison,
   two cross-location conclusions, both witnesses, five-event reconstruction
   and verdict.
5. Generate Case 2 variations until the override, moved-mark and counterweight
   packages have each been observed.
6. Confirm incomplete or incorrect proof can produce a weaker outcome while a
   complete chain produces the Master Advocate result.
7. Disable SFX and FX separately and confirm gameplay remains understandable;
   re-enable them and confirm sound, motion and haptic feedback return.
8. Force-close Expo Go during a case, reopen it and confirm local progress
   resumes.
9. Repeat with the cloud project unreachable and confirm play remains local and
   responsive.
10. On a phone-width display, confirm no horizontal scrolling or clipped action
    buttons appear on the evidence board, courtroom, reconstruction or verdict.

## Platform export

Run:

```bash
npx expo export --platform all --clear
```

The release gate requires successful Android, iOS and web bundles with all
local courtroom JPEG and WAV assets resolved.
