---
title: beat-lyric-map
description: "Map a song for planning a lip-sync or music video. Finds the tempo, every beat and bar, the sections (verse/chorus-style parts, lettered by similarity), and when each lyric line is sung, at which bar and beat. Writes a readable map plus JSON, and gives the start time to use for each line's lipsync-sync playback track. Use when the user wants beat or lyric timestamps, a shot plan or cut points for a song, wants to know where a line or the chorus starts, or is about to make playback tracks for filming."
kind: "Skill 2 · map the song"
---

# beat-lyric-map

> **When Claude uses it:** Map a song for planning a lip-sync or music video. Finds the tempo, every beat and bar, the sections (verse/chorus-style parts, lettered by similarity), and when each lyric line is sung, at which bar and beat. Writes a readable map plus JSON, and gives the start time to use for each line's lipsync-sync playback track. Use when the user wants beat or lyric timestamps, a shot plan or cut points for a song, wants to know where a line or the chorus starts, or is about to make playback tracks for filming.
>
> Lives at `~/.claude/skills/beat-lyric-map/SKILL.md`, with `scripts/songmap.py`.


One command turns a song file into a map: tempo, bars, sections, and timed lyric lines. Everything runs on this Mac; nothing is uploaded.

Script: `scripts/songmap.py`. **Run it with the skill's own Python**, which has numpy and mlx-whisper installed:

```bash
~/.claude/skills/beat-lyric-map/.venv/bin/python ~/.claude/skills/beat-lyric-map/scripts/songmap.py "song.mp3" --lyrics lyrics.txt --language en --out "<folder>"
```

If `.venv` is missing: `python3 -m venv ~/.claude/skills/beat-lyric-map/.venv && ~/.claude/skills/beat-lyric-map/.venv/bin/pip install numpy mlx-whisper`.

## Before running

- **The song file.** If they only have a YouTube link, use **youtube-to-mp3** first.
- **The lyrics, strongly recommended.** Ask the user to paste them; save them to `lyrics.txt`, one sung line per line (`[Chorus]`-style tags and blank lines are ignored). With pasted lyrics the words are exactly right and only the *timing* comes from the transcription. Without them, the map uses Whisper's transcript, which mishears sung words, especially over loud music. Say so in the output.
- **Output folder:** next to the song unless they say otherwise.

The first run downloads the Whisper model (~1.6 GB, a few minutes); later runs take about a minute and a half per song. `--no-lyrics` skips it entirely (beats and sections in a second or two).

## Options

- `--bpm N`: override the tempo when the estimate is half or double what they hear (common with slow ballads and fast hip-hop). Ask them to tap along if unsure.
- `--beats-per-bar 3`: waltz time (default 4).
- `--clicks`: also writes `<name>.clicks.wav`, the song with a click on every beat (higher click on each bar's 1). **Offer this.** Listening for 20 seconds is the fastest way to check the grid; play it with `afplay`.
- `--language en`: skips language detection; set it when you know the language.
- `--model mlx-community/whisper-small-mlx`: much faster and smaller, less accurate.

## Reading the map

`<name>.map.md` has:

- **Sections**: start time, starting bar, length in bars. Letters repeat when parts sound alike (A B A B is likely verse/chorus/verse/chorus), but it's a guess from the sound, not the words: confirm with the lyrics.
- **Lyrics**: each line's time and `bar.beat`, and **Playback from**: the downbeat one bar before the line. That's the `--start` to hand to **lipsync-sync**'s `playback` command (together with the BPM), so the count-in leads straight into the bar before the line.
- **Bars**: the downbeat of every bar, for cutting on the beat in iMovie.

`<name>.map.json` has every beat, bar, section, word, and line, for other tools.

Summarise for the user: tempo, the section layout, and the lines they're likely to film first. Then offer to make the playback tracks.

## Accuracy, honestly

- Tested on a synthetic song with known answers: tempo exact, beats within 10 ms, section boundaries exact, line starts within 50 ms with pasted lyrics.
- Real songs: the bar numbering starts from the first downbeat the tracker found and can be off by a beat or two if the song opens with a pickup or a free-time intro; `--clicks` reveals it. Songs that speed up or slow down get a grid that follows them only loosely.
- Lyric lines with `(guessed)` in the Matched column had no words recognised; their time is interpolated between neighbours. Check them by ear.

## What it taught me about media or AI

*To fill in.*
