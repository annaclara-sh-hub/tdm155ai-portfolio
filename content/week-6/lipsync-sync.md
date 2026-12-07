---
title: lipsync-sync
description: "Sync lip-sync / music-video takes to the song for iMovie. Makes a playback track (a short metronome count-in, then the song from a chosen moment) to play out loud while filming, then finds that playback in each recorded take and exports clips already lined up with the song, plus a full-length song base clip, so in iMovie every take snaps to 0:00 and stays in sync. Use when the user is filming to a song, wants a count-in or click before a section, needs to line up takes with music, or says their lip sync is out of sync in iMovie."
kind: "Skill 3 · film and sync"
---

# lipsync-sync

> **When Claude uses it:** Sync lip-sync / music-video takes to the song for iMovie. Makes a playback track (a short metronome count-in, then the song from a chosen moment) to play out loud while filming, then finds that playback in each recorded take and exports clips already lined up with the song, plus a full-length song base clip, so in iMovie every take snaps to 0:00 and stays in sync. Use when the user is filming to a song, wants a count-in or click before a section, needs to line up takes with music, or says their lip sync is out of sync in iMovie.
>
> Lives at `~/.claude/skills/lipsync-sync/SKILL.md`, with `scripts/lipsync.py`.


Lip-sync takes are hard to line up by eye. This skill fixes that at both ends:

1. **Before filming:** a playback track = 1 s silence → a count-in (accented first click) → the song from the exact moment the user picks. They play it from a phone or speaker while filming, so every take records the same clicks.
2. **After filming:** the script finds that playback inside each take's audio (GCC-PHAT cross-correlation, sub-millisecond) and writes clips where **clip time = song time**. In iMovie nothing has to be nudged.

Script: `scripts/lipsync.py` in this skill's folder (Python 3 + numpy, ffmpeg/ffprobe). Run it with `python3 <skill-dir>/scripts/lipsync.py ...`.

## 1. Make the playback track

Need: the song file (if they only have a YouTube link, use the **youtube-to-mp3** skill first), the start time of the section, and the tempo.

```bash
# tempo: analyses 40 s from --start. Can be off by 2x; check the half/double values against the song
python3 lipsync.py bpm "song.mp3" --start 1:05

# count-in + song from 1:12.40 to 1:45 (omit --end for the rest of the song)
python3 lipsync.py playback "song.mp3" --start 1:12.40 --end 1:45 --bpm 96 --beats 4 --snap --out playback
```

- `--beats` is the count-in length (4 default; 8 gives the performer more time to settle).
- `--snap` nudges `--start` onto the nearest beat onset (within 150 ms) so the count-in lands in time. Report if it moved.
- Outputs in `--out`: `<name>.playback.wav`, `<name>.playback.m4a` (AirDrop this to the phone that plays it), and `<name>.cue.json`. **Keep the cue file;** sync needs it.
- Offer to play it (`afplay file.wav`) so they can check the count-in feels right.

Filming tips to pass on (briefly): start recording *before* pressing play; play the track out loud from a speaker, not headphones, so the camera mic hears it; one playback track per section, and reuse it for every take of that section.

## 2. Sync the takes

```bash
python3 lipsync.py sync playback/<name>.cue.json ~/Movies/takes/*.MOV --out ~/Movies/lipsync-synced
```

- `--mode full` (default): each clip is padded with black (or trimmed) so its 0:00 is the **song's** 0:00. Also writes `00-song-base.mov`: black picture plus the full song, the same size as the takes.
- `--mode trim`: each clip instead starts exactly on the downbeat where the section starts; the file name says the song time (`take__song@1m12.400s.mov`). Use it when the project *is* just this section.
- `--audio song` (default): the clip's sound is the original song, perfectly placed. `camera` keeps the room audio (shifted to match), `none` drops it.
- `--dry-run` reports offsets without writing video.
- Output is HEVC (10-bit kept for iPhone HDR), constant frame rate, which iMovie imports cleanly.

Read the printed JSON per take: `quality` is `good` (confidence ≥ 10), `check` (6–10: watch it before trusting), or `failed` (< 6: the playback wasn't audible, e.g. headphones or the take started after the song section; no file is written, exit code 2). Tell the user which song range each take covers (`song_covered`). `sync-report.json` keeps the record.

### Slow motion

For dreamy slow-mo lip sync, film at a high frame rate while the song plays *faster*, then slow the footage back down:

```bash
python3 lipsync.py playback "song.mp3" --start 1:12.40 --end 1:45 --bpm 96 --speed 2 --out playback   # song 2x fast
python3 lipsync.py sync "playback/<name> x2.cue.json" takes/*.MOV --out ~/Movies/lipsync-synced
```

- Film at `speed × 30` fps (2 → 60 fps, 4 → 120 fps). Sync slows each take by `--speed` and exports it at a constant `fps / speed` (120 / 4 = 30), with the song at normal speed.
- The camera must record **sound** in slow-mo mode, because the sync listens for the playback. Phones do. The **Canon G7X's High Frame Rate (120p) mode records no audio**, so those clips can't be auto-synced: film at 60p with `--speed 2` instead, or line them up by eye.
- `--audio camera` slows the room sound too (it'll sound low and stretched); `song` is usually what you want.

Different sections need their own playback track and cue; sync each group of takes with its own cue.

## 3. Put it in iMovie

iMovie can't be scripted or import edit lists, so give the user these steps (for `--mode full`):

1. New Movie. Drag in the whole synced folder.
2. Drag **`00-song-base.mov`** into the timeline first. It's the full song with a black picture, the backbone.
3. For each take: drag it **above** the base so its left edge snaps to the very start (0:00). In the overlay menu (the icon over the viewer) choose **Cutaway**. Turn its volume to 0 (the song already plays from the base).
4. Drag the cutaway's **left edge** right to where the shot should come in, and its right edge to where it should end. Trimming an edge doesn't move the picture, so it stays in sync.
5. Repeat. Gaps show the black base; fill them with another take.

Offer `open <out-dir>` to show the folder in Finder.

## If sync looks off

- Consistently late/early by the same small amount on every take: check the take was filmed at a normal frame rate, or that slow-mo takes were synced with a `--speed` cue (see below).
- Drifts over a long take: rare on phones. Split it into shorter takes and sync again.
- `failed`: listen to the take. Was the playback audible? If the take misses the count-in entirely, it still syncs as long as some of the first 12 s of the section is in it; otherwise make a playback track that starts later.

## What it taught me about media or AI

*To fill in.*
