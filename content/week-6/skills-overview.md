---
title: Overview and division of labor
description: Why the project needed these skills, how they chain together, and who did what.
kind: overview
---

# Overview

**The problem:** lip-sync takes are hard to line up by eye, and a music video is cut on the beat. Without tools, every take has to be slid into place by hand in iMovie.

**The chain:**

```mermaid
flowchart LR
  A[YouTube link] -->|youtube-to-mp3| B[song.mp3]
  B -->|beat-lyric-map| C[tempo, bars, sections, timed lyrics]
  C -->|lipsync-sync| D[playback track with count-in]
  D --> E[film takes with playback out loud]
  E -->|lipsync-sync| F[takes synced to 0:00 in iMovie]
```

| Skill | What it does |
| --- | --- |
| [youtube-to-mp3](youtube-to-mp3.md) | Downloads the song, or one section of it, as audio |
| [beat-lyric-map](beat-lyric-map.md) | Finds the tempo, bars and sections, and when each lyric line is sung |
| [lipsync-sync](lipsync-sync.md) | Makes count-in playback tracks to film to, then lines every take up with the song |
| [Boogie filter](boogie-filter.md) | The look of my week 4 inspiration board, turned into a style I can apply to footage |

## What I added after the first run

*To fill in:* for example, the slow-mo option (`--speed 2`) after finding that the G7X's 120p mode records no sound.

## Division of labor

*To fill in, one honest line:* what I decided and tested (the workflow, what counts as in sync, the filming), and what Claude wrote (the scripts and the `SKILL.md` text).

The [Video Studio](../week-7/video-studio.md) app that runs these skills behind buttons came later, in week 7.

## What it taught me about media or AI

*To fill in.*
