---
title: Video Studio, the app
description: A local app that gets Canon G7X footage ready for iMovie and runs the three skills behind buttons.
kind: app
---

# Video Studio

A local app (Python, standard library only, at `~/AI/video-studio/`) for getting Canon G7X footage ready for iMovie, with the three skills behind buttons. Everything runs on the Mac. Nothing is uploaded except the text summary sent by **Ask Claude**.

## The four tabs

1. **Footage:** import from the SD card, preview, trim, and fix what iMovie chokes on: variable frame rates, odd frame rates, 120 fps clips, and unsupported codecs.
2. **Music & Sync:** get the song ([youtube-to-mp3](../week-6/youtube-to-mp3.md)), map its beats ([beat-lyric-map](../week-6/beat-lyric-map.md)), make playback tracks, and sync takes ([lipsync-sync](../week-6/lipsync-sync.md)).
3. **AI Assist:** Whisper transcription on the Mac, finding cuts, auto-naming clips, a shot plan cut every N bars, and Ask Claude.
4. **Export to iMovie:** a `For iMovie/` folder with numbered clips, music, synced takes over a song base clip, and a `CUT SHEET.md` with the bar downbeats.

## The sync board

`video-studio/board/` is a *Boogie Wonderland* sync board: the song's waveform, a lyric lane, and a lane per take, so you can see which take covers which line.

## Screenshots

These are from November 7, after the app had grown into the editor I cut the video in ([week 8](../week-8/finishing-the-video.md)). They come from the picture-in-picture shots in the reflection video.

![Song sections: the beat map's lettered parts, which I could drag, rename, split and merge](/media/week-7/video-studio/sections.jpg)

![A section's timeline: the waveform, text on the beat, and the takes as a filmstrip](/media/week-7/video-studio/timeline.jpg)

![One shot's settings: zoom and crop, beat effect, speed, transition and look](/media/week-7/video-studio/look.jpg)

![The whole project on one timeline](/media/week-7/video-studio/overview.jpg)

![Ask Claude to fill: describing what I wanted in plain words](/media/week-7/video-studio/fill.jpg)

![What Claude did with the fill, and its questions back to me](/media/week-7/video-studio/fillresult.jpg)

*To add:* a screenshot of the sync board.

## The song map it starts from

The timeline starts from the [beat-lyric-map](../week-6/beat-lyric-map.md) of the song: about 131.8 BPM, 4 beats a bar, 158 bars, 4:48.67 long. The sections are the map's first guess, lettered by how alike they sound. In the app I then re-cut and renamed them by hand. (From `03-song-map/beat-map.md` in the [context repository](https://github.com/annaclara-sh-hub/boogie-wonderland-music-video).)

| Section | Starts | Bar | Bars |
|---|---|---|---|
| A | 0:00.55 | 1 | 13 |
| B | 0:24.77 | 14 | 5 |
| C | 0:33.95 | 19 | 11 |
| D | 0:54.05 | 30 | 4 |
| E | 1:01.34 | 34 | 4 |
| B | 1:08.67 | 38 | 4 |
| F | 1:16.00 | 42 | 5 |
| G | 1:25.13 | 47 | 7 |
| H | 1:37.90 | 54 | 7 |
| I | 1:50.72 | 61 | 7 |
| J | 2:03.55 | 68 | 9 |
| K | 2:20.02 | 77 | 8 |
| L | 2:34.59 | 85 | 8 |
| M | 2:49.13 | 93 | 27 |
| I | 3:37.81 | 120 | 14 |
| E | 4:03.30 | 134 | 9 |
| N | 4:19.71 | 143 | 8 |
| O | 4:34.13 | 151 | 4 |
| P | 4:41.39 | 155 | 4 |

## What it taught me about media or AI

*To fill in.*
