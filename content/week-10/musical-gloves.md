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

## The original and my version

Imogen Heap's Mi.Mu gloves are worn: sensors in the gloves and on her arms read every movement. Mine has no hardware at all, only the laptop camera watching my hands. The improved version (December 7) adds the note column on the right edge of the picture, so I can see which note each height plays and where to move my hand to reach the next one.

## How it was made

- **`mapping.js` is the file to change:** which gesture does what for each hand, the scale, the voice-shift intervals, the effect ranges, the loop length and the synth's sound. Everything else is machinery.
- **`Gloves.jsx`** runs the camera and the models. It works out which hand is which on the mirrored picture, measures openness (fingertips' distance from the wrist relative to the palm) and tilt, smooths the values, and draws the hand skeletons. A gesture has to be held for about 0.16 seconds before it fires, so passing shapes don't trigger anything.
- **The note column** (added December 7): the right edge of the camera picture lists every note the right hand can play, from C3 at the bottom to C5 at the top, each in the band of height that plays it. The note you're on lights up, and a dashed line runs to it from the dot on your hand (the base of the middle finger, the point that sets the height). Before, only the current note was named, so you couldn't see where to move to reach the next one.
- **`gloves-audio.js`** is the sound engine: microphone → pitch shift → echo → reverb, a loop recorder, a lead synth through a filter, a pluck and a drone. The sound plays in the page itself rather than on the class stage, because live synthesis and a live microphone need very low latency.

Use headphones with the microphone on, or the speakers feed back into it.

## Where it lives

On GitHub as its own app: [annaclara-sh-hub/musical-gloves](https://github.com/annaclara-sh-hub/musical-gloves) (private). To run it: `pnpm install`, then `pnpm dev`, and open http://localhost:3000 in Chrome. The same `gloves/` folder runs on the CD 10 page of this portfolio.

It started as `/track/gloves` in a local copy of the class repo, `~/tdm155ai-week-10/nextjs/app/track/gloves/` with `nextjs/lib/cv/gloves-audio.js`, which is not committed there.
