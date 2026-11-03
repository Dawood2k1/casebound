# Casebound asset credits

## Courtroom sound effects

- Production date: 29 July 2026
- Production method: local FFmpeg synthesis using sine tones, envelopes,
  filtered pink noise and simple mixes
- Format: mono 44.1 kHz PCM WAV
- Runtime: static bundled assets; no network request
- Voice content: none

| Asset | Purpose |
| --- | --- |
| `assets/courtroom/sfx/tick.wav` | selection and dialogue-step confirmation |
| `assets/courtroom/sfx/paper.wav` | opening or carrying a case file |
| `assets/courtroom/sfx/inspect.wav` | entering an object close-up |
| `assets/courtroom/sfx/clue.wav` | filing a clue |
| `assets/courtroom/sfx/solve.wav` | completing a clue test |
| `assets/courtroom/sfx/error.wav` | rejected puzzle or courtroom action |
| `assets/courtroom/sfx/impact.wav` | objection and judgment impact |
| `assets/courtroom/sfx/reveal.wav` | updating the final reconstruction |

The sounds are deliberately brief and use `mixWithOthers`, so they can sit
alongside a passenger’s music or podcast without taking exclusive audio focus.
Players can disable them with the persistent **SFX** switch in the courtroom
header.

The active application contains no synthetic speech, narration player,
transcript card, physical-marker mode, room-setup mode or scanner mode.

## The Last Encore artwork

- Production date: 1 August 2026
- Production method: OpenAI's built-in ImageGen tool, directed with original
  Casebound prompts and reviewed against the approved Case 2 blueprint
- Runtime format: static local 1024 × 1536 JPEG assets at quality 85
- Runtime services: none; the application does not call an image-generation
  or cloud API
- Third-party stock material: none used in this Case 2 set

| Asset | Purpose |
| --- | --- |
| `assets/courtroom/last-encore/main-stage.jpg` | Home preview, briefing, stage investigation and reconstruction |
| `assets/courtroom/last-encore/control-booth.jpg` | second investigation location |
| `assets/courtroom/last-encore/prompt-book.jpg` | override-cue alignment base |
| `assets/courtroom/last-encore/recovered-cue-strip.jpg` | restored override-cue layer |
| `assets/courtroom/last-encore/rehearsal-mark.jpg` | moved-mark comparison base |
| `assets/courtroom/last-encore/current-stage-mark.jpg` | current-stage comparison layer |
| `assets/courtroom/last-encore/current-weight-rail.jpg` | counterweight comparison base |
| `assets/courtroom/last-encore/signed-weight-manifest.jpg` | expected-weight comparison layer |
| `assets/courtroom/last-encore/ruth-calder.jpg` | Ruth Calder witness portrait |
| `assets/courtroom/last-encore/mara-venn.jpg` | Mara Venn witness portrait |
| `assets/courtroom/last-encore/leo-ash.jpg` | Leo Ash witness portrait |
| `assets/courtroom/last-encore/adrian-cross.jpg` | Adrian Cross witness portrait |

The original generated PNG masters are retained in the project evidence bank.
Release copies were converted locally with macOS `sips`; the images are not
generated or altered at runtime. Exact source filenames, prompt specifications,
rejected iteration and conversion details are preserved at
`05-ethics-and-assets/LAST_ENCORE_ARTWORK_PROVENANCE.md`.

## References

- Expo SDK 54 audio documentation:
  https://docs.expo.dev/versions/v54.0.0/sdk/audio/
- University of London academic regulations:
  https://www.london.ac.uk/current-students/academic-regulations
- University of London General Regulations 2025-2026, section 7.9:
  https://www.london.ac.uk/sites/default/files/general-regulations-2025-26.pdf
