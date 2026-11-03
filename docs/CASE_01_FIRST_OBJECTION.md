# Case 1: The First Objection

Status: historical introductory-case blueprint  
Target duration: 4 to 5 minutes  
Purpose: examiner-friendly vertical slice of the complete engine

This records the design baseline used to build Case 1. The released interaction
contract is described in `README.md` and `TESTING.md`; later tap-only evidence,
courtroom and reconstruction changes intentionally supersede gesture language
retained here as development-history evidence.

## Case file

Court archive assistant Amara Quinn is accused of removing a sealed evidence
drive during a sixty-second power interruption. Her access badge appears in the
door log, and a court security officer claims to have seen her leaving the
archive. Trial begins with the prosecution treating the case as already solved.

The player must establish that the digital access event and the eyewitness
account cannot both describe the truth.

## Cast

| ID | Character | Role | Required portrait states |
| --- | --- | --- | --- |
| amara | Amara Quinn | Client and archive assistant | anxious, hopeful, defeated |
| counsel | Player counsel | Defence lawyer | represented through first-person UI |
| judge | Judge Imani Cole | Trial judge | neutral, warning, verdict |
| vale | Rowan Vale | Court security officer | neutral, pressured, exposed |
| ellis | Nia Ellis | Senior records clerk | neutral, pressured, exposed |
| crown | Marcus Reed | Opposing counsel | confident, challenged |

## Shared locations

### Court archive

One illustrated background with interactive layers:

- sealed evidence cabinet;
- access terminal;
- wall clock;
- security desk;
- loose incident report;
- reflective archive window;
- badge fragment;
- seal fibre;
- power relay indicator.

### Courtroom

One illustrated background with:

- witness stand;
- judge;
- opposing counsel;
- defence evidence tray;
- credibility indicator;
- testimony strip.

## Scenario package A: Guard cover-up

Hidden truth:

- Culprit: Rowan Vale.
- Motive: sell the evidence drive to clear a private debt.
- Method: clone Amara's badge, interrupt the archive relay and remove the drive.
- False statement: "The archive cameras remained active throughout the
  interruption."
- Decisive evidence: relay log plus frozen CCTV frame.

Visual overrides:

- cloned badge fragment beneath the security desk report;
- amber relay indicator;
- frozen CCTV frame at 21:17:42;
- Rowan's rust-red coat reflected in the archive window.

Argument:

```text
Relay interruption
→ CCTV frame froze before the logged exit
→ eyewitness time came from an invalid image
→ cloned badge created the access event
→ Amara was framed
```

## Scenario package B: Clerk cover-up

Hidden truth:

- Culprit: Nia Ellis.
- Motive: prevent the drive exposing alteration of archived testimony.
- Method: break and remake the cabinet seal, then use Amara's unattended badge.
- False statement: "The evidence cabinet seal was intact when security
  arrived."
- Decisive evidence: reversed seal fibre plus incident-report photograph.

Visual overrides:

- seal fibre trapped in the cabinet hinge;
- green relay indicator;
- incident photograph showing the seal applied backwards;
- Nia's blue archive glove reflected in the cabinet handle.

Argument:

```text
Reversed seal
→ cabinet was opened before security arrived
→ incident report records a false intact seal
→ borrowed badge explains the access event
→ Amara was framed
```

The seed selects package A or B. It does not freely combine their culprit,
method, evidence or testimony.

## Complete playable flow

```mermaid
flowchart TD
    A["Briefing: Amara's badge appears in the log"] --> B["Archive scene"]
    B --> C{"Player inspects visible objects"}
    C --> D["Recover package-specific physical trace"]
    C --> E["Open access terminal"]
    D --> F["Manipulation puzzle"]
    E --> F
    F --> G{"Investigation focus"}
    G -->|"Establish timing"| H["Timing evidence supported"]
    G -->|"Establish provenance"| I["Physical evidence supported"]
    H --> J["Courtroom testimony"]
    I --> J
    J --> K["Swipe and press statements"]
    K --> L{"Present evidence to exact claim"}
    L -->|"Supported contradiction"| M["Witness account collapses"]
    L -->|"Weak presentation"| N["Credibility damaged; retry remains"]
    N --> K
    M --> O["Three-link argument board"]
    O --> P["Verdict resolver"]
    P --> Q["Acquittal"]
    P --> R["Mistrial"]
    P --> S["Conviction"]
```

## Checkpoint 1: Briefing

Target: 20 seconds.

- Three short tap-paced client/lawyer dialogue beats.
- Shows Amara, the charge and the prosecution's two claims:
  access log plus eyewitness.
- Action is Open archive reconstruction, not a comprehension question.

## Checkpoint 2: Illustrated archive

Target: 45 to 60 seconds.

Primary interaction:

- pan the archive;
- tap the pulsing access terminal;
- slide the incident report aside;
- inspect the package-specific physical trace.

Required discoveries:

- access event at 21:18;
- package-specific trace.

Accessibility:

- Scene navigator lists Access terminal, Incident report, Cabinet, Clock and
  Window in spatial order.
- Selecting an object performs the same open or move action.

Anti-hidden-object rule:

- the report edge visibly overlaps the trace;
- the terminal pulses after five seconds;
- the scene navigator is always available;
- no required target is smaller than the minimum touch area.

## Checkpoint 3: Evidence manipulation

Target: 40 to 50 seconds.

Package A:

- scrub the relay timeline;
- align the power drop with the frozen CCTV time;
- creates verified evidence "Frozen frame discrepancy."

Package B:

- rotate the photographed seal overlay;
- align it with the recovered fibre direction;
- creates verified evidence "Reversed archive seal."

Accessibility:

- previous/next timeline segment controls for package A;
- rotate-left/rotate-right controls for package B.

## Investigation focus branch

The player chooses a legal strategy, not a factual answer:

- Establish timing first.
- Establish provenance first.

Both can reach acquittal. The choice changes:

- which evidence becomes immediately admissible;
- the witness's pressed dialogue;
- the order of argument slots.

If the player skips provenance, decisive evidence remains conditional until the
witness admits control of the relevant system or object.

## Checkpoint 4: Testimony

Target: 60 to 90 seconds.

Three swipeable statements:

1. "I responded as soon as the archive alarm sounded."
2. Package-specific central claim.
3. "Amara was the only person whose badge entered the archive."

Actions:

- swipe or use previous/next;
- press a statement;
- open evidence tray;
- select or drag evidence onto the exact claim.

Package A contradiction:

- target statement: cameras remained active;
- evidence: Frozen frame discrepancy;
- prerequisite: relay log examined.

Package B contradiction:

- target statement: seal was intact;
- evidence: Reversed archive seal;
- prerequisite: incident report examined.

Wrong presentation:

- costs 20 credibility;
- gives a specific explanation such as "That record does not address camera
  continuity";
- returns to testimony;
- cannot reduce credibility below zero without moving to verdict warning.

No answer list asks which statement is false.

## Checkpoint 5: Argument board

Target: 40 to 50 seconds.

Three slots:

1. Why the prosecution record is unreliable.
2. What created the false access event.
3. Why Amara cannot be identified as the person who removed the drive.

The player places evidence or propositions into the chain. Drag and
select-then-slot are equivalent.

Strong chain:

- decisive contradiction;
- badge explanation;
- package-specific physical trace.

Partial chain:

- decisive contradiction;
- one supporting link.

Unsupported chain:

- no decisive contradiction or credibility exhausted.

## Endings

### Acquittal

Requirements:

- decisive contradiction exposed;
- three argument links complete;
- decisive evidence admitted;
- credibility greater than zero.

Ending:

- charge fails;
- Amara is acquitted;
- the responsible official is referred for investigation;
- result explains the exact evidence chain.

### Mistrial

Requirements:

- decisive contradiction exposed;
- only two argument links complete, or decisive evidence remains conditional.

Ending:

- prosecution account is no longer reliable;
- judge orders a new hearing;
- Amara is not cleared yet;
- replay summary identifies the missing legal foundation without revealing the
  alternative package.

### Conviction

Fallback:

- contradiction not exposed, or credibility reaches zero before a supported
  argument.

Ending:

- the badge record and unchallenged testimony stand;
- Amara is convicted;
- counsel receives an appeal prompt and a clear state explanation;
- the player can replay the same seed and take a different path.

## Resource values

- Starting credibility: 60.
- Weak evidence presentation: -20.
- Unsupported final link: detaches without additional penalty.
- One optional hint: no credibility penalty, but reduces score.
- No real-time countdown in Case 1.

## Assets required for the vertical slice

### Backgrounds

- court archive, portrait orientation with wide safe crop;
- courtroom, portrait orientation with tablet-safe extension.

### Object layers

- incident report;
- access terminal glow;
- badge fragment;
- seal fibre;
- relay indicator;
- CCTV frame;
- seal photograph overlay;
- evidence drive;
- three argument cards.

### Portraits

- Amara: three states;
- Judge Cole: three states;
- Rowan: three states;
- Nia: three states;
- Marcus: two states.

Only Rowan or Nia appears as the primary witness for a generated run, but both
must exist before package B can be considered playable.

### Effects

- evidence collected;
- evidence verified;
- credibility warning;
- claim challenged;
- evidence admitted;
- verdict stamp.

## Stage 1 acceptance checklist

- [x] The case has a complete beginning, investigation, trial and result.
- [x] Two seeded packages are internally coherent.
- [x] The procedural boundary is explicit.
- [x] Player decisions affect evidence state and ending.
- [x] Acquittal, mistrial and conviction are reachable.
- [x] No primary checkpoint is an MCQ.
- [x] Every gesture has an accessible equivalent.
- [x] Required visual assets are enumerated.
- [x] Loss is explained and replayable.
- [x] The case is small enough for a vertical slice.
