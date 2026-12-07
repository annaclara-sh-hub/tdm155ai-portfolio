---
title: HumanTest
description: An installation that interrogates a visitor to decide whether they are human or AI, while they watch their own face being analyzed.
kind: project
status: in progress
---

# HumanTest

**An in-person installation.** A visitor walks in and is interrogated. A camera reads their face while a calm, polite voice asks questions meant to decide whether they are **human or AI**. On a screen in front of them, they watch their own face being analyzed, with a forensic ticker scrolling measurements, flags and verdicts.

## The premise

The starting point is the Voight-Kampff test from *Blade Runner*: an empathy test that claims to separate humans from replicants, but whose questions really measure whether the subject shares a particular set of cultural norms. HumanTest leans into that. The test for humanity is a test of conformity, and the forensic apparatus around it performs an authority it doesn't have.

The research found the same pattern again and again. Every "test for humanity" ends up measuring **distance from a norm** set by whoever designed the test: Galton's composite faces, the Voight-Kampff's moral world, early intelligence tests, CAPTCHA's American street scenes, and face trackers trained mostly on lighter skin. HumanTest performs that measurement with total confidence and lets the visitor feel *human* slide into *normal*.

## Where it is

**Planning (December 3–6).** I wrote the plan in stages, each in its own folder of the repo:
1. **Inspiration:** four research files on tests for humanity from Voight-Kampff and Turing to CAPTCHA, about 25 artworks on being classified, scored and watched, the history of reading faces, and the visual and sound language of the screen, the ticker and the room.
2. **Experience design:** the visitor's journey, the script, the screen and the verdict, and a care plan.
3. **Technical plan:** the architecture, perception and voice, hardware and budget, and a roadmap.

**The venue change (December 6).** I won't build a physical booth or buy anything. The piece runs in the Learning Lab's **green screen room**. The visitor faces the room's TV, and the room next door shows a **split screen**: on one side, what the visitor sees; on the other, the analysis.

**The skeleton app (December 6).** It's a working first version on the `skeleton-app` branch, about 2,100 lines with tests:
- **A show server** runs the interrogation from an editable YAML script and serves two pages: `/subject`, a single view for the TV, and `/observer`, the split view.
- **Face tracking** runs in the visitor's browser with MediaPipe, borrowed from the week 10 installations app.
- **Transcription** runs locally with whisper.cpp, borrowed from the week 8 interview machine's recorder.
- **The ticker** generates the scrolling measurements.
- **The verdict** is drawn by a sealed process that never sees the sensors, so it can't actually read anyone.

On December 7 I also asked to add facial-expression analysis from the Learning Lab's `expressions` repo.

**The first test run (December 7)** showed what to change next:
- **The mic:** it didn't seem to hear my answers and kept repeating itself. It needs to show clearly when it's listening, and to give more time to answer.
- **The script:** it felt pre-programmed. It should build on each answer, analyze it, and shift the questions. It needs many more scenarios than the mice in the shed, and a different baseline test for each visitor, so no two visits are the same.
- **The voice:** a female voice instead of a male one.
- **The look:** less cartoonish green, more minimal and eerie, taking inspiration from *Severance*.

I've started a bank of scenarios, and a research agent is looking at *Severance*'s visual language.

## Strongest ideas so far

- **The interrogation** opens on a giant live close-up of the visitor's iris. The questions escalate from neutral to loaded. Partway through, the rules flip: an empathy round that rewards feeling, then a drill that rewards flatness.
- **The ticker** mixes real face-mesh numbers with invented metrics, because real numbers make fake ones believable. The metrics drift from biometric (blink rate) to cultural ("TOO POLITE: −5 human"), all with high-precision confidence scores.
- **The verdict** comes as one blunt word, HUMAN or NOT HUMAN, then the breakdown. At the end, the visitor learns that an AI scored "more human" than they did on the same test. They leave with a card, filled in and stamped by hand (no printer, since nothing is bought).

## Open questions

- **Consent and data:** ask for consent at the door, process everything on the machine, and keep faces only in memory.
- **Bias:** real face tracking performs unevenly across skin tones. Should the piece show this on screen or be designed around it, so it never lands as an unintended judgement about race or disability?

## Where it comes from in the term

- **Week 2:** the faces game, reading faces and matching them to names.
- **Week 5:** the green screen. I first learned it in the studio, and now the whole piece happens in a green screen room.
- **Week 8:** the interview machine's recorder and transcription, which the app reuses.
- **Week 9:** agents. The interrogator is a character with a script and a goal.
- **Week 10:** camera tracking with MediaPipe, from the installations app and my musical gloves.

**Repository:** [annaclara-sh-hub/HumanTest](https://github.com/annaclara-sh-hub/HumanTest) (private).

## What it taught me about media or AI

*To fill in.*
