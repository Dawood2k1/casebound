# Casebound

**[Play it in your browser](https://dawood2k1.github.io/casebound/)** (web demo; cloud saves are switched off there)

![Casebound on a phone: the home screen, the theatre scene and an evidence close-up](docs/images/casebound.jpg)

My final project for CM3050 Mobile Development, University of London. The module
mark was 87%, the highest of all candidates in the April–September 2026 session.

Casebound is a local-first, one-handed courtroom mystery built with React
Native and Expo SDK 57. The player investigates visual locations, understands
physical and digital clues, challenges witnesses and reconstructs the case for
the judge.

The Home case library contains two complete cases:

- **The First Objection — The People v. Amara Quinn**: a five-minute
  introductory case with two seeded truths;
- **The Last Encore — The People v. Devon Hale**: an intermediate theatre case
  with two locations, two witness rounds and three seeded truths.

Neither case requires QR codes, room setup, a printer, camera permission or a
network connection.

## Run in Expo Go

Requirements:

- Node.js 20.19 or newer
- The current Expo Go release compatible with SDK 57
- npm

```bash
npm install
npx expo start -c
```

Scan the QR code with Expo Go. The `-c` option clears Metro’s asset cache so
the latest local art and sound effects are loaded.

## Active game loop

1. **Case selection** — compare the difficulty, expected duration and seeded
   route count, then open a case from Home.
2. **Client briefing** — tap through a short exchange and establish what must
   be proved.
3. **Scene inspection** — open an exhibit, work with its raw facts and create
   an observation instead of being told the answer.
4. **Clue test** — tap, align or scrub evidence to expose a hidden physical
   change through reliable touch controls.
5. **Evidence board** — pin observations into magnetic threads and test them
   to forge a defensible conclusion.
6. **Cross-examination** — press a witness and place earned proof against the
   exact phrase it contradicts.
7. **Courtroom reconstruction** — order the causal timeline and attach proof
   to the critical events.
8. **Verdict** — acquittal, second trial or conviction, depending on the
   player’s actions.

## Procedural variation

A deterministic seed selects one coherent scenario package. Case 1 can choose:

- a security officer cover-up using a copied badge and frozen camera feed; or
- a records clerk cover-up using a removed and reversed cabinet seal.

Case 2 can choose:

- a removed manual-override cue controlled by Mara Venn;
- a moved performance mark connected to Leo Ash; or
- a missing counterweight hidden by Adrian Cross.

The seed controls the witness, culprit, clue relationships, contradiction and
ending while preserving a logically solvable case. Replaying the same seed
reproduces the same facts; generating a new variation can select a different
package.

## Technical stack

- Expo SDK 57 and React Native 0.86
- React Navigation native stack
- `expo-audio` for short local interaction sound effects
- `expo-haptics` for accessible game-feedback choreography
- AsyncStorage for authoritative local progress and the retry outbox
- optional Supabase anonymous auth/Postgres sync and aggregate verdict RPC
- Static local JPEG and WAV assets
- JavaScript throughout the application shell and courtroom game

No account, camera or network connection is required for core play. Gameplay
works offline after the Expo bundle is loaded. See
`docs/CLOUD_SETUP.md` to activate private anonymous backup and community
verdict totals in a release build.

## Verification

```bash
npm run verify
npx expo-doctor --verbose
npx expo export --platform all --clear
```

`npm run verify` parses every authored JavaScript module, runs Expo's ESLint
rules with zero warnings permitted, then validates both case definitions, all
five seeded scenario packages,
all three outcome classes, witness and clue isolation, deterministic replay,
mobile-safe interaction behavior, the Supabase gateway
contract, final asset mappings and the active UI contract.

## Important files

- `src/courtroom/CourtroomCaseScreen.js` — active game flow
- `src/courtroom/components/CourtroomInspection.js` — zoomed clue reading
- `src/courtroom/components/CourtroomSfx.js` — local sound-effect playback and
  the persisted SFX preference
- `src/courtroom/engine.js` — deterministic case state and rules
- `src/courtroom/data/firstObjection.js` — case content and scenario packages
- `src/courtroom/data/lastEncore.js` — theatre case content and three isolated
  scenario packages
- `src/courtroom/cases/caseRegistry.js` — registered playable cases and their
  isolated save keys
- `src/courtroom/useCaseSession.js` — case-agnostic local save, restore and
  replay session plus optional cloud hand-off
- `src/cloud/CaseboundCloud.js` — local-first outbox, anonymous session and
  retry lifecycle
- `supabase/migrations/20260809_casebound_cloud.sql` — RLS-protected cloud
  schema and aggregate verdict function
- `docs/CLOUD_SETUP.md` — owner activation and acceptance instructions
- `scripts/courtroom-test.cjs` — engine and branch tests
- `scripts/courtroom-ui-test.cjs` — active-mode and interaction contract
- `scripts/cloud-test.cjs` — cloud gateway and failure-contract tests
- `ASSET_CREDITS.md` — audio and final artwork provenance
