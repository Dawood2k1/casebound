# Assessment coverage

| Area | Released Casebound evidence | Demonstration |
| --- | --- | --- |
| Mobile-first UX | One-handed portrait layout, safe areas, large semantic controls, optional sound/FX and no required drag or sensor gesture | Complete either case in Expo Go using taps only |
| Navigation | Native stack separates Home, help, save/sync, project information, case library and the generic player | Navigate Home → Case files → either case → verdict → library |
| Data modelling | Characters, locations, evidence, observations, conclusions, testimony, proof links, outcomes and presentation are validated case data | Compare the two definitions while the shared player remains unchanged |
| Procedural logic | A deterministic seed selects one coherent package from two Case 1 and three Case 2 possibilities | Replay the same code, then generate a different version |
| Advanced interaction | Hotspot inspection, fact linking, step-based evidence manipulation, cross-location boards, breakpoint objections and proof-linked timeline reconstruction | Demonstrate a Case 2 comparison and multi-finding final claim |
| Animation and haptics | Reusable feedback cues coordinate motion, sound and haptic patterns, respect reduced motion and remain optional | Toggle FX, then trigger clue, objection and verdict feedback |
| Persistence | AsyncStorage saves progress and settings locally before optional cloud hand-off | Force-close Expo Go mid-case and resume |
| Cloud/API integration | Supabase anonymous authentication, private progress upsert, retry outbox, verdict insert and aggregate RPC | Open Save & Sync, finish a case and inspect community totals |
| Offline resilience | Local case data, art, audio and progress remain authoritative; bounded cloud requests cannot block play | Continue with Supabase unreachable or networking disabled |
| Privacy and ethics | RLS protects per-user progress; the mobile role cannot read raw verdict rows; public statistics are aggregate only | Inspect the migration and cloud gateway tests |
| Accessibility | Semantic roles, labels and selected states, high contrast, minimum targets, reduced-motion handling and equivalent touch controls | Complete a case with SFX and FX disabled |
| Testing and maintainability | Documented modules, generic registry/engine, fixture isolation, zero-warning Expo ESLint, deterministic suites and rendered touch tests | Run `npm run verify` and `npx expo-doctor --verbose` |
| Deployment readiness | Expo SDK 54 configuration, EAS project metadata and successful web/iOS/Android exports | Run the all-platform export and launch the Expo examiner link |

## Outcome and variation coverage

- **Case 1:** two coherent culprit packages and four-claim reconstruction.
- **Case 2:** override-coverup, moved-mark and counterweight-fraud packages,
  two locations, two witnesses and five-claim reconstruction.
- **Verdicts:** complete exposure/acquittal, reasonable-doubt or mistrial paths,
  and conviction when the defence remains unsupported.

## Deliberate sensor decision

Phone tilt was prototyped and rejected after device testing showed that it made
precision evidence controls less reliable. The release uses accessible step
controls instead. This is a documented user-experience decision, not an
unimplemented placeholder; haptics provide purposeful native-device feedback
without becoming a compulsory input method.
