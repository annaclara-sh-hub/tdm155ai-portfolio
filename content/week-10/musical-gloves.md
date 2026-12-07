---
title: Musical gloves
description: Mi.Mu-style hand control from the camera. The right hand plays a synth, the left hand shapes your voice and the effects, and hand shapes are switches.
kind: app
---

# Musical gloves

Imogen Heap performs with the **Mi.Mu gloves**, sensor gloves that turn hand movements into music: one hand plays an instrument, the other shapes her voice, and hand postures work like switches. This is a version with no gloves. The laptop camera and MediaPipe's hand and gesture models do the sensing, and the sound is made live in the browser with Tone.js.

I built it on November 11 as a new page, `/track/gloves`, in the week 10 class app.

## How it plays

**Right hand: the instrument**

| Move | What it does |
|---|---|
| Open palm | Start the lead synth |
| Closed fist | Stop the synth |
| Hand height | Picks the note, from a two-octave minor pentatonic starting at C3: low hand, low note |
| Hand openness | Filter: a curled hand sounds dark, an open hand sounds bright |
| Thumb–index pinch | Plucks a note at the current pitch |
| Victory (✌️) | Drone on or off (root and fifth) |

**Left hand: the voice and effects** (microphone on)

| Move | What it does |
|---|---|
| Open palm | Let your voice through |
| Closed fist | Mute your voice (Mi.Mu's "grab") |
| Tilt, like turning a dial | Pitch-shift your voice, from an octave down to an octave up |
| Hand height | Reverb: low is dry, high is a big room |
| Hand openness | Echo |
| Victory (✌️) | First time: record your voice. Second time: loop it (up to 8 seconds) |
| Thumb down | Clear the loop |

**Either hand:** "I love you" (🤟) turns everything off.

## How it was made

- **`mapping.js` is the file to change:** which gesture does what for each hand, the scale, the voice-shift intervals, the effect ranges, the loop length and the synth's sound. Everything else is machinery.
- **`Gloves.jsx`** runs the camera and the models. It works out which hand is which on the mirrored picture, measures openness (fingertips' distance from the wrist relative to the palm) and tilt, smooths the values, and draws the hand skeletons. A gesture has to be held for about 0.16 seconds before it fires, so passing shapes don't trigger anything.
- **`gloves-audio.js`** is the sound engine: microphone → pitch shift → echo → reverb, a loop recorder, a lead synth through a filter, a pluck and a drone. The sound plays in the page itself rather than on the class stage, because live synthesis and a live microphone need very low latency.

Use headphones with the microphone on, or the speakers feed back into it.

## What to improve

*To fill in:* what felt wrong when I played it, and what to change first.

## Where it lives

`~/tdm155ai-week-10/nextjs/app/track/gloves/` (`page.jsx`, `Gloves.jsx`, `mapping.js`) and `nextjs/lib/cv/gloves-audio.js`, in a separate local copy of the class repo (not the one in `~/AI`). It's not committed. A copy of the same files is in `~/Downloads/nextjs/`. To run it: `pnpm dev` in that `nextjs/` folder, then open `/track/gloves` in Chrome.

## What it taught me about media or AI

*To fill in.*
