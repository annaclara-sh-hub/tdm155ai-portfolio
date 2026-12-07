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

*To add:* a screenshot of the app and of the board, saved in `nextjs/public/media/week-6/`.

## What it taught me about media or AI

*To fill in.*
