---
title: A crew of sub-agents
description: Nine Claude sub-agents, one per job on a music video shoot, from researcher to test audience, including a joke doctor I ended up dropping.
kind: agents
---

# A crew of sub-agents

Before I had skills, I set up a crew: nine Claude Code **sub-agents**, each with one job on a music video production. Claude can hand a task to the right specialist. Each one is a short Markdown file with a name, a description of when to use it, the tools it may use, and its instructions.

At this point the plan was a **silly, upbeat music video** filmed with friends on a phone or a cheap camera, so the crew is built around comedy and a small budget.

## The crew

| Sub-agent | Its job |
|---|---|
| `mv-researcher` | Studies silly, upbeat music videos as a form: real examples, why they work (gags, pacing, choreography, color, budget tricks), with sources |
| `mv-concept-writer` | Turns the song into a concept and a one-page treatment, pitching 3–5 one-sentence concepts, each with a different "engine" |
| `mv-beat-mapper` | Maps the song's sections, tempo, counts of eight, hits and drops into the beat map every other decision hangs on |
| `mv-storyboarder` | Turns the treatment and beat map into a numbered shot list and rough storyboard frames |
| `mv-shoot-planner` | The producer: schedule to the November 6 deadline, call sheets, props and costumes, locations, crew roles, music rights |
| `mv-technique-tutor` | Writes one how-to tutorial per technique: lip-sync to playback, simple choreography, phone cinematography, lighting, cutting on the beat |
| `mv-joke-doctor` | The gag factor: punches up the comedy (see below) |
| `mv-edit-coach` | Coaches the edit: assembling takes to the beat map, pacing, comic timing, color, titles, export |
| `mv-test-audience` | An honest first audience for a concept, storyboard or cut: where attention, laughs and energy rise or dip |

## The joke doctor, and why I dropped it

`mv-joke-doctor` was a comedy punch-up writer. It looked for the video's "game" (its one absurd rule) and suggested gags tied to song moments: a visual pun on a lyric, a reveal on the downbeat, a smash cut on a drop, a callback in the final chorus, a button after the last note. It was told to keep everything kind and safe to film, with no jokes at someone's real expense.

I ended up not including it, because it was kind of useless for this video.

## What it taught me about AI

**Most of the crew wasn't useful.** Nine agents, one per job on a film set, looked like a production team, but most of them never produced anything I kept. No output from any of them was saved.

Looking back, the ones that failed were the ones whose job was **taste**: the concept writer, the joke doctor, the test audience. They were briefed on a generic "silly, upbeat music video," not on the video I actually wanted, so they could only produce generic ideas. Which gag is funny, which concept is mine, and what an audience will feel all depend on who's making the video and for whom, and a one-paragraph brief doesn't carry that.

The jobs that survived were **mechanical**: finding the beats and lining takes up with the song. Those have a right answer, so I could tell whether they worked. They became skills in week 6, a single repeatable step rather than a whole crew. The same pattern shows up in the [footnote detector](footnote-detector.md): AI was useful where the result could be checked, and not where the judgement had to be mine.

## What happened next

The crew was a map of every job on a shoot, and the jobs I really needed became tools in [week 6](../week-6/README.md). The beat mapper's job became the `beat-lyric-map` skill, and the technique tutor's lip-sync-to-playback became `lipsync-sync`.

**Where it lives:** `~/AI/tdm155ai-week-5/.claude/agents/`, one file per sub-agent, created October 7. It's in my local copy of the class repo and not committed.
