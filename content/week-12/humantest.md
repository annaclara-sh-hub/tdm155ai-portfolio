---
title: HumanTest
description: An installation that interrogates a visitor to decide whether they are human or AI, while they watch their own face being analyzed.
kind: project
status: shown at the shareout, December 9
---

# HumanTest

**An in-person installation.** A visitor walks in and is interrogated. A camera reads their face while a calm, polite voice asks questions meant to decide whether they are **human or AI**. On a screen in front of them, they watch their own face being analyzed. Next door, on the observer's screen, a forensic ticker scrolls measurements, flags and verdicts. At the end the room's lights turn **green for human** or **red for not human**.

I showed it at the project shareout and exhibit on December 9. People looked a little scared when the instrument pulled up the information it had gathered about them, and I was delighted. It was fun and interactive, and I'm pretty happy with how it turned out.

## The premise

HumanTest puts the two sources below together. The test for humanity is a test of conformity, and the forensic apparatus around it performs an authority it doesn't have. The research found the same pattern again and again: every "test for humanity" ends up measuring **distance from a norm** set by whoever designed it, from Galton's composite faces to CAPTCHA's American street scenes and face trackers trained mostly on lighter skin.

## Inspiration

- **Blade Runner: the Voight-Kampff test.** The test claims to tell humans from replicants. It's an empathy test: the machine watches pupil dilation while an interrogator asks questions meant to provoke emotion, many of them about how we treat animals, to see whether the subject navigates the boundary of which creatures we extend empathy to, what we can eat and what we can kill. The scene is also funny. A subject asks, "Is this testing whether I'm a replicant or a lesbian, Mr. Deckard?" It's a joke, but a telling one: you can't fully test for empathy, and you can't fully test for humanness, because our notions of humanness are entangled with our own cultural context and the social norms we carry in our minds.
- **Jennifer Rhee: *The Robotic Imaginary*.** Rhee is critical of humanism but keeps the human as an important analytical concept, and calls for a substantial reconceptualization of it: the human is fundamentally unknowable. Her two case studies, the uncanny valley and the Turing test, show how the robot, by gesturing at both the human and the not-human, exposes the dehumanizing exclusions that make up our conceptions of being human.

## Features

- **The dossier:** at the start, the instrument pulls up information gathered about the visitor. That was the moment people's faces changed at the shareout.
- **Points that move with the story:** the visitor sees their face as a field of points. During each scenario the points briefly transform into the scene being narrated, then return to the face. Seeing only your own face would be boring, and seeing only the story loses the unsettling part, so the scene appears for a short while and the rest of the time you look at the rendering of yourself.
- **The pushpin face:** a dark neumorphic theme where the face is pressed into a grid of pins, like the pin-art toys you push your hand into. It looks 3D and invokes a painful, jutting-out feeling. It wasn't always visually clear, and it's the version I liked most.
- **An interrogation that escalates:** it opens on a giant live close-up of the visitor's iris. The questions escalate from neutral to loaded. Partway through, the rules flip: an empathy round that rewards feeling, then a drill that rewards flatness. Every visitor also gets an instrument that grows more hostile and at some point flashes red for contempt or for not being polite, even if their face didn't show it. The test is fictional and mostly for dramatic effect, and this was more fun and scarier.
- **The forensic ticker:** it mixes real face-mesh numbers with invented metrics, because real numbers make fake ones believable. The metrics drift from biometric to cultural, and some are deliberately silly, like "non-standard cadence", so it's clear that humanness is being *expected* rather than found.
- **A script that doesn't repeat:** I wanted a weird, robotic, but still thinking person behind the screen, not "noted", "next" after every answer. Using the week 9 multi-agent setup, several agents played different visitors taking the test and one agent read all the transcripts to find where the instrument got stagnant, repetitive or nonsensical. I used its list of the most repeated phrases to diversify the questions and responses.
- **A verdict that never read you:** the verdict is drawn by a sealed process that never sees the sensors, so it can't actually read anyone. It comes as one blunt word, HUMAN or NOT HUMAN, and the room's lights turn green or red. Having the room turn red when you're revealed to be a robot, or show contempt, made the whole thing feel more powerful than my first prototype without lights.
- **Two screens and two lights:** the show server runs the interrogation from an editable YAML script and serves `/subject` for the screen the visitor faces and `/observer` for the split view. Face tracking runs in the browser with MediaPipe, and transcription runs locally with whisper.cpp. On the day, my laptop showed the observer view, a monitor in the room showed the subject view, and two lights were connected to my laptop.
- **The human behind the curtain:** the microphone didn't pick up single-word answers, which is how the interrogation ends. The failure mode I built in was me typing what the subject said from my own ears, which is why I had to be in the room. A hard five-minute cap, set because the original 15 minutes would have been unbearable, also made the instrument's last lines come out of sequence ("two more questions, stay still", then "thank you").

## Stakes for this project

- **Who sets the standard?** You are always tested against some standard, and we embed our own cultural norms into it. In my case the question is who gets to decide who is human. In a job interview it's who fits the norm of "professional", which tends to mean white Western corporate norms. Real systems already use the same logic: AI interviews that score word choice for professionalism, culture fit or enthusiasm, and lie detectors that will probably be paired with AI. They very likely penalize second-language speakers and neurodivergent people.
- **Everything is designed, just like the instrument.** I designed this test in a specific way, and so is everything else we use: each technology has a goal. Technology is neither good nor bad, and it isn't neutral. We should not attribute agency or objectivity to it, and we should remind ourselves that things were made with biases and purposes. "AI is going to change our society in this way" skips the human systems, regulation and culture that decide how things happen, and the people who design the tools.
- **Whose voice was it?** The piece ends with a line that points back at the maker: *The machine made its choice. Now ask yourself whose voice it was using.*
- **What counts as human will matter more.** With the rise of agentic AI, and the work of keeping AI aligned, we'll have to think hard about what it means to be aligned with humanity, and draw clear boundaries between what is good for humanity and what is human or not human. This test is a way to start thinking about that.

## Open questions

- **Bias:** real face tracking performs unevenly across skin tones. Should the piece show this on screen or be designed around it, so it never lands as an unintended judgement about race or disability?
- **Consent and data:** the app processes everything on the machine and keeps faces only in memory. What should visitors be told at the door?
- **If I did it again:** I'd scale up the equipment. My computer only had two ports, so it wasn't possible to connect it to a TV or a microphone as well. In an ideal setup, maybe with a MIDI board (I'll have to look into it), there would be a real microphone in the interrogation room, the observer view on the big TV outside, and more lights.

## Where it comes from in the term

- **Week 2:** the faces game, reading faces and matching them to names.
- **Week 5:** the green screen. I first learned it in the studio, and the first plan put the whole piece in a green screen room.
- **Week 8:** the interview machine's recorder and transcription, which the app reuses.
- **Week 9:** agents. The interrogator is a character with a script and a goal, and the imposter and villa agents became the practice visitors and the reviewer that rewrote the script.
- **Week 10:** camera tracking with MediaPipe, from the installations app and my musical gloves.

**Repository:** [annaclara-sh-hub/HumanTest](https://github.com/annaclara-sh-hub/HumanTest) (private).

## What it taught me about media or AI

**Real systems use the same logic.** We rarely meet an "are you human or a replicant" test, but modern AI systems often measure involuntary biological or affective signals to decide whether someone is truthful, employable, safe, or, in my case, human. More and more people go through job interviews where an AI reads their résumé and a candidate sits in front of a webcam while an algorithm analyzes their word choice, and perhaps their facial movements, to score professionalism, culture fit or enthusiasm. That isn't very different from what my test does. Such systems very likely penalize second-language speakers and neurodivergent people. Lie detectors will probably be next.

**Technology has no agency of its own.** The test didn't decide what it meant to be human. It was told what to decide, and we came up with the verdict. So "whose voice was this test?" is a gesture at what it means to be human, and also at the idea that people make technology. We attribute way too much agency to it, saying "AI is going to change our society in this way", when it's human systems, regulation and culture that decide how things happen, and people design tools in specific ways. Just as I designed this test in a specific way, everything we use has a goal. Technology is neither good nor bad, and it isn't neutral.

**Why it matters next.** With the rise of agentic AI, and the work of keeping AI aligned, we'll have to think about what it means to be aligned with humanity, and draw clear boundaries between what is good for humanity and what is human or not human. This test is a way to start thinking about that.

**About my own process.** Giving Claude inspiration wasn't enough. It started to look good when I learned the design vocabulary myself. And I was limited by my materials, not my imagination: two ports on one laptop set the shape of the installation.
