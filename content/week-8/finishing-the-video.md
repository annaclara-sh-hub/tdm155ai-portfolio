---
title: Finishing the music video
description: The shoot, a shared sync board, a compression skill, AI cartoon clips, the edit in Video Studio, the reflection video, and the context repository, from November 3 to 7.
kind: process
---

# Finishing the music video

Week 8's deadline was Friday, November 6: the finished piece and a context repository. This is what the last week looked like.

## Nov 3: the shoot

27 takes on the Canon G7X (MVI_6093–6119), plus set photos of the green poses.

## Nov 4: getting the takes in sync

- **The Boogie Wonderland Sync Board.** With every clip in a shared photo album, I wanted a precise visual tool for dragging each take into sync with the song. Claude built it as a shared claude.ai page: the song's waveform, a lyric lane, one lane per take, and a karaoke line that fills in gold as the song is sung. I made sure Solomae could open it too, so we could sync together.
- **The `compress-video` skill.** The 4K takes filled my disk. The footage didn't need to be 4K, so I had Claude turn compression into a skill and file it with my week 6 skills. It shrinks one file, several, or a whole folder with ffmpeg, keeps each take's name so other tools still match it, and never writes over an original.

## Nov 5–7: editing in Video Studio, and building it as I went

I edited the video in [Video Studio](../week-7/video-studio.md), adding to the app whenever the edit needed something:
- the [Boogie filter](../week-6/boogie-filter.md) as a look
- section labels I re-timed by hand
- a playhead needle while listening
- text and designs that pop up on the beat
- zoom, strobe and other beat effects
- transitions (fade to black, fade to white)
- splitting, copying, pasting and reordering clips, undo, and crop
- **Ask Claude to fill**, which picks shots only from the clips I've ticked, or adds only overlays

**AI cartoon clips.** I wanted some scenes where fully AI-generated cartoon versions of us dance. Claude tested two ways of doing it with our fal API key. The clips came out silent, since the song goes back in during editing.

**The export broke first.** ffmpeg rendered nothing on the first try. Fixing it went into the reflection.

## Nov 7: the reflection and the context repository

- **The reflection video.** Claude transcribed my two takes and cut them to six minutes, including the raw seven-minute take, with section titles and picture-in-picture shots of the app.
- **The context repository.** I asked for *everything* related to the music video to go into one GitHub repository, [boogie-wonderland-music-video](https://github.com/annaclara-sh-hub/boogie-wonderland-music-video) (private). It holds the inspiration board, set photos, song map, the app with its full commit history, the final timeline, the AI clips, every export and the reflection. The videos are in its `media` release. I shared it with mkuzmick.

## What it taught me about media or AI

*To fill in.*
