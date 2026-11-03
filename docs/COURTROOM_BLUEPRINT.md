# Casebound: Burden of Proof

Status: Stage 1 design baseline  
Date: 29 July 2026  
Runtime target: React Native, Expo SDK 54, standard Expo Go

## Product statement

Casebound: Burden of Proof is a replayable courtroom investigation game. The
player is a defence lawyer who examines illustrated scenes, physically
manipulates evidence, challenges exact witness statements and constructs an
argument that can lead to acquittal, dismissal, mistrial, a negotiated outcome
or conviction.

The seed determines what happened. The player's actions determine what can be
discovered and proved.

## Player promise

The game will not ask the player to solve a case through recurring multiple
choice questions. It will let the player prove a theory by manipulating objects
and relationships:

- inspect a visible scene;
- move, rotate, align, wipe, scrub or reconstruct evidence;
- swipe between testimony statements;
- press a statement for detail;
- present an evidence object against a specific claim;
- connect facts into an argument;
- live with the legal consequences of missed, weak or inadmissible evidence.

## Non-negotiable design rules

1. No recurring A/B/C knowledge questions.
2. No six identical scan or code-entry checkpoints.
3. No invisible-pixel hunting. Interactive objects need visual affordances.
4. No random loss. Every adverse outcome must be traceable to game state.
5. No arbitrary culprit shuffling. Every generated truth comes from a validated
   scenario package.
6. No single mistake ends a case unless the player has knowingly accepted a
   final-risk action.
7. Buttons describe actions such as Inspect, Press, Present, Reconstruct,
   Challenge and Continue. They do not describe possible answers.
8. Drag interactions always have a select-then-target accessibility path.
9. The retired physical-marker prototype is not mounted by the active app.
10. New systems must be case-data driven rather than authored directly inside
    screen components.

## Game structure

```mermaid
flowchart TD
    A["Case briefing"] --> B["Seed selects validated hidden truth"]
    B --> C["Investigation board"]
    C --> D["Illustrated scene examination"]
    D --> E["Evidence manipulation"]
    E --> F["Investigation decision"]
    F --> G["Courtroom opening"]
    G --> H["Swipeable witness testimony"]
    H --> I["Press a statement"]
    I --> J["Present evidence to an exact claim"]
    J --> K["Construct argument chain"]
    K --> L["Verdict resolver"]
    L --> M["Acquittal or dismissal"]
    L --> N["Mistrial or negotiated outcome"]
    L --> O["Conviction"]
```

## Core screens

### Case library

- Shows only content-complete courtroom cases.
- Currently exposes one verified vertical slice: The First Objection.
- Never displays an unfinished or retired mode as playable.

### Counsel's desk

- Is the only playable entry point from the home screen.
- Shows the case summary, client, court date and generated case code.
- Lets the player open the investigation map or case file.

### Investigation map

- Presents illustrated locations as places, not answer choices.
- Selecting a location spends an investigation action when the case has a
  limited-action rule.
- Locked locations state the evidence or event required to open them.

### Illustrated scene

- Uses a background image plus separate interactive layers.
- Supports pan and zoom without requiring exact pixel accuracy.
- Interactive objects can have idle motion, edge highlight, depth shadow or
  contextual magnification.
- A discovered object becomes a manipulable evidence item rather than a long
  text paragraph.

### Evidence laboratory

- Hosts focused tactile interactions.
- Initial supported puzzle families:
  - align two layers;
  - reconstruct fragments;
  - scrub a timeline or recording;
  - wipe or reveal a surface;
  - rotate an object to match an outline.
- Puzzle parameters come from case data and the selected scenario package.

### Case file

- Evidence is represented as objects with image, provenance, reliability and
  admissibility state.
- Opening an item explains what was observed and how it was obtained.
- Evidence can be selected for presentation or argument construction.

### Courtroom

- Displays judge, witness, opposing counsel and the player's bench.
- Testimony is horizontal and statement based.
- The player swipes between statements, presses one, or opens the evidence
  tray.
- Presenting valid evidence changes the testimony graph.
- Weak or irrelevant evidence affects credibility but should normally allow
  recovery.

### Argument board

- The player places evidence and propositions into a causal chain.
- Connections are validated from data, not screen-specific conditions.
- A complete chain resolves the strongest ending currently supported.

### Result

- Explains the verdict through evidence and state.
- Shows discovered, missed, admitted and rejected evidence.
- Identifies the decisive branch without revealing unplayed scenario packages.
- Offers replay with the same seed or a new variation.

## Interaction language

| Player intent | Primary interaction | Accessible equivalent |
| --- | --- | --- |
| Examine a scene | Pan, zoom and tap visible object | Object navigator with scene labels |
| Move an object | Drag | Select object, then select destination |
| Rotate evidence | Two-finger or one-finger dial | Step-left and step-right controls |
| Reveal a surface | Finger wipe | Reveal slider |
| Scrub recording | Drag waveform playhead | Previous/next segment controls |
| Navigate testimony | Horizontal swipe | Previous/next statement buttons |
| Press testimony | Press-and-hold or Press action | Press button |
| Present evidence | Drag evidence to statement | Select evidence, then Present |
| Build argument | Drag cards into slots | Select card, then select slot |

## No-MCQ acceptance test

A checkpoint fails design review if its primary interaction can be accurately
rewritten as "read a question and tap the correct textual answer."

Allowed:

- choose which location to spend time investigating;
- choose whether to risk pressing a witness;
- select a statement as the target of evidence;
- select an evidence object, then manipulate or present it;
- accept or reject a plea after seeing its consequence.

Not allowed:

- "Who is the culprit?" followed by suspect buttons;
- "Which evidence proves the alibi is false?" followed by evidence titles;
- repeated dialogue options where only one advances;
- code entry when the correct code is printed directly beside the field;
- a picture where tapping an arbitrary invisible rectangle is the only action.

## Procedural versus authored content

The game is procedurally configured, not procedurally improvised.

Authored and reviewed:

- case premise;
- characters;
- illustrated locations;
- scenario packages;
- evidence meaning;
- testimony;
- contradiction rules;
- endings.

Seeded within safe bounds:

- selected scenario package;
- clue placement among compatible scene anchors;
- puzzle parameters;
- statement presentation order;
- secondary dialogue;
- optional evidence;
- time and route modifiers.

Runtime content generation is out of scope. The case must remain playable
offline and deterministic for testing.

## Branching philosophy

A branch represents strategy or resource commitment, not a disguised correct
answer.

Examples:

- investigate the security desk before the archive cabinet;
- spend the final analysis token on CCTV or document reconstruction;
- press a witness despite a credibility warning;
- challenge admissibility now or establish provenance first;
- accept a negotiated outcome or risk the full verdict.

Branches may reconverge when appropriate. The game does not need unique content
for every possible action sequence; it needs consequences that are legible and
stateful.

## Outcome model

Potential outcomes:

- acquittal;
- dismissal because central evidence is compromised;
- mistrial because reasonable doubt exists but the complete alternative is not
  proved;
- negotiated outcome when a case supports it;
- conviction.

Outcome factors:

- decisive contradictions exposed;
- required evidence discovered;
- evidence admitted;
- credibility remaining;
- investigation resources remaining;
- argument links completed;
- explicit case flags.

Loss is a complete authored ending, not a generic game-over modal.

## Visual direction

Working style: editorial legal thriller.

- Deep navy and charcoal environments.
- Warm ivory case files.
- Oxblood red for risk and contradiction.
- Teal for verified evidence.
- Muted gold for court authority and successful argument links.
- Graphic 2D illustrated scenes with layered objects.
- Character portraits with neutral, pressured and broken states.
- Paper, glass, tape, waveform and security-interface textures.
- Stamped feedback such as EVIDENCE ADMITTED, CLAIM CHALLENGED and VERDICT.

The visual language must be original. Courtroom drama conventions may inspire
the presentation, but characters, assets, layouts and signature effects must
not copy another game's protected expression.

## Audio and haptics

- Short transmissions and courtroom lines, never lengthy exposition.
- Paper movement, evidence placement, courtroom ambience and gavel effects.
- Light haptic for inspection.
- Medium haptic for accepted evidence.
- warning haptic for credibility damage.
- distinctive success pattern for a contradiction.
- visual equivalents for every sound cue plus a persistent sound-effects
  switch; no required information is audio-only.

## Case roadmap

1. The First Objection - 4 to 5 minute complete examiner case.
2. The Vanishing Exhibit - 15 to 20 minute flagship case.
3. Dead Air - 8 to 10 minute case after the first two are stable.

Case 3 is not listed as playable until it reaches the same acceptance standard.

## Vertical-slice acceptance gate

The courtroom direction replaces the current main flow only after Case 1 can:

- start from a clean Expo Go installation;
- select a deterministic scenario package;
- complete one illustrated scene interaction;
- complete one evidence manipulation puzzle;
- navigate and press testimony;
- present evidence to an exact statement;
- construct an argument;
- reach at least one winning and one losing ending;
- save and resume mid-case;
- complete every gesture through an accessible alternative;
- pass the JavaScript source check, unit tests, Expo Doctor and Android export;
- receive a user test where the player does not describe it as an MCQ quiz.
