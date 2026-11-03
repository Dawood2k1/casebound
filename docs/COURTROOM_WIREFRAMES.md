# Courtroom vertical-slice wireframes

Status: historical low-fidelity interaction specification  
Purpose: validate hierarchy and interaction before visual production

This document preserves the original prototype decisions as evidence of the
design process. Drag and gesture ideas shown below were superseded by the
released tap-only controls documented in `TESTING.md` after phone testing found
gesture/scroll conflicts.

These wireframes describe behaviour, not final styling. Every screen uses safe
areas, scrolls where content can grow and remains within a readable tablet
width.

## 1. Counsel's desk

```text
┌─────────────────────────────────────┐
│ CASEBOUND                 CASE 01   │
│                                     │
│ THE FIRST OBJECTION                 │
│ The People v. Amara Quinn           │
│ ─────────────────────────────────── │
│                                     │
│ ┌───────────┐  Trial begins today   │
│ │  CLIENT   │  Charge: removal of   │
│ │ PORTRAIT  │  sealed evidence      │
│ └───────────┘                       │
│                                     │
│ CASE CODE: 7K4-PQ2                  │
│ Hidden truth fixed by this seed     │
│                                     │
│ ┌─────────────────────────────────┐ │
│ │ OPEN ARCHIVE RECONSTRUCTION     │ │
│ └─────────────────────────────────┘ │
│                                     │
│ [Case file]        [Accessibility]  │
└─────────────────────────────────────┘
```

Primary action begins the case. No configuration form appears before the
examiner can play.

## 2. Illustrated archive

```text
┌─────────────────────────────────────┐
│ ARCHIVE RECONSTRUCTION      01 / 05 │
│ ─────────────────────────────────── │
│ ┌─────────────────────────────────┐ │
│ │        ILLUSTRATED SCENE        │ │
│ │                                 │ │
│ │  [clock]      [cabinet/handle]  │ │
│ │                                 │ │
│ │  [security desk]   [terminal]   │ │
│ │   └ report layer                │ │
│ │                                 │ │
│ │     drag to pan • pinch zoom    │ │
│ └─────────────────────────────────┘ │
│                                     │
│ OBJECTIVE                           │
│ Establish whether the badge record  │
│ can identify who entered.           │
│                                     │
│ [Scene navigator]    Evidence 1/2   │
└─────────────────────────────────────┘
```

Interaction:

- scene occupies the majority of the screen;
- terminal and report have visible affordances;
- selecting the report allows it to slide;
- discovered evidence animates into the case-file tray;
- the objective describes legal purpose, not the required tap target.

## 3. Evidence manipulation

Package A:

```text
┌─────────────────────────────────────┐
│ VERIFY THE TIMELINE                 │
│                                     │
│ CCTV  ───────●────────── 21:17:42   │
│ POWER ─────●──────────── 21:17:38   │
│                                     │
│ [          FRAME PREVIEW          ] │
│                                     │
│ Drag the playhead and align the     │
│ power interruption with the image.  │
│                                     │
│ [Previous segment] [Next segment]   │
│                                     │
│ MATCH QUALITY  ███████░░░           │
└─────────────────────────────────────┘
```

Package B:

```text
┌─────────────────────────────────────┐
│ VERIFY THE ARCHIVE SEAL             │
│                                     │
│          ┌─────────────┐            │
│          │ photo layer │            │
│          │   ↻ drag    │            │
│          └─────────────┘            │
│          recovered fibre            │
│                                     │
│ [Rotate left]       [Rotate right]  │
│                                     │
│ ALIGNMENT     ████████░░            │
└─────────────────────────────────────┘
```

The puzzle reports continuous progress rather than asking which time or
orientation is correct.

## 4. Investigation focus

```text
┌─────────────────────────────────────┐
│ CHOOSE YOUR LEGAL STRATEGY          │
│ One preparation action remains.     │
│                                     │
│ ┌─────────────────────────────────┐ │
│ │ SECURITY TIMELINE FILE          │ │
│ │ Establish when the record failed│ │
│ │ Drag to the preparation desk    │ │
│ └─────────────────────────────────┘ │
│                                     │
│ ┌─────────────────────────────────┐ │
│ │ EVIDENCE PROVENANCE FILE        │ │
│ │ Establish how the trace arrived │ │
│ │ Drag to the preparation desk    │ │
│ └─────────────────────────────────┘ │
│                                     │
│      [ PREPARATION DESK SLOT ]      │
└─────────────────────────────────────┘
```

This is a branch, not a knowledge test. Both strategies can support a strong
outcome, but they change admissibility and testimony detail.

## 5. Cross-examination

```text
┌─────────────────────────────────────┐
│ CROSS-EXAMINATION       CREDIBILITY │
│ WITNESS: ROWAN VALE          60     │
│ ─────────────────────────────────── │
│ ┌──────────┐                        │
│ │ WITNESS  │  “The archive cameras │
│ │ PORTRAIT │   remained active      │
│ └──────────┘   throughout.”         │
│                                     │
│  ‹  statement 1 / 3  ›              │
│                                     │
│ [PRESS THIS STATEMENT]               │
│                                     │
│ ┌─────────────────────────────────┐ │
│ │ EVIDENCE TRAY  ▲                │ │
│ │ [relay log] [badge] [report]    │ │
│ └─────────────────────────────────┘ │
│                                     │
│ Drag evidence onto the testimony.   │
└─────────────────────────────────────┘
```

After a supported presentation:

```text
┌─────────────────────────────────────┐
│                                     │
│        CLAIM CHALLENGED             │
│                                     │
│  The frame froze four seconds       │
│  before the claimed sighting.       │
│                                     │
│          [CONTINUE]                 │
│                                     │
└─────────────────────────────────────┘
```

The effect is original to Casebound and should not imitate another game's
typography, composition or animation.

## 6. Argument board

```text
┌─────────────────────────────────────┐
│ BUILD THE DEFENCE ARGUMENT          │
│                                     │
│ [Unreliable prosecution record]     │
│                 ↓                   │
│ [Cause of false access event]       │
│                 ↓                   │
│ [Why Amara cannot be identified]    │
│                                     │
│ EVIDENCE TRAY                       │
│ [relay] [badge] [trace] [report]    │
│                                     │
│ Verified links  2 / 3               │
│                                     │
│ [PRESENT ARGUMENT]                  │
└─────────────────────────────────────┘
```

The board accepts drag or select-then-slot. Unsupported links detach and
explain the missing relationship.

## 7. Verdict

```text
┌─────────────────────────────────────┐
│            ACQUITTED                │
│                                     │
│ ┌───────────┐  The access record    │
│ │  VERDICT  │  could not identify   │
│ │   STAMP   │  Amara Quinn.         │
│ └───────────┘                       │
│                                     │
│ DECISIVE CHAIN                      │
│ Relay → frozen frame → cloned badge │
│                                     │
│ Discovered 4   Admitted 3   Missed 1│
│                                     │
│ [Replay same case code]             │
│ [Generate another variation]        │
│ [Return to case library]            │
└─────────────────────────────────────┘
```

Mistrial and conviction use the same information hierarchy and explain the
state that produced them.

## Responsive rules

- On narrow phones, testimony portrait reduces before text width is reduced.
- On tablets, the scene and objective can form a two-column layout.
- Interactive scenes retain one coordinate system and use aspect-fit
  transforms; touch anchors are converted from relative coordinates.
- Evidence tray becomes a bottom sheet on phones and a side panel on tablets.
- Argument cards wrap only in the tray, never inside required chain slots.
- No critical control relies on landscape orientation.
