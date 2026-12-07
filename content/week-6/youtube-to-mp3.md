---
title: youtube-to-mp3
description: "Download the audio of a YouTube video (or a section of it) as an MP3 or M4A file with yt-dlp, ready to drop into iMovie or to feed the lipsync-sync skill. Use when the user gives a YouTube link and wants the song, audio, or soundtrack as a file, says 'youtube to mp3', or needs a song for a lip-sync or music video."
kind: "Skill 1 · get the song"
---

# youtube-to-mp3

> **When Claude uses it:** Download the audio of a YouTube video (or a section of it) as an MP3 or M4A file with yt-dlp, ready to drop into iMovie or to feed the lipsync-sync skill. Use when the user gives a YouTube link and wants the song, audio, or soundtrack as a file, says "youtube to mp3", or needs a song for a lip-sync or music video.
>
> Lives at `~/.claude/skills/youtube-to-mp3/SKILL.md`, with `scripts/yt2audio.py`.


Turn a YouTube link into an audio file with `yt-dlp` (it uses `ffmpeg` to convert). Both are installed with Homebrew; if either is missing: `brew install yt-dlp ffmpeg`.

## Ask (only what you don't already know)

1. **The link.** One video, not a playlist, unless the user says so.
2. **Whole track or a section?** For a lip-sync video they often want the whole song; a section is `start-end` in `M:SS`.
3. **Format.** Default **MP3** (what they asked for). Suggest **M4A** if it's going into iMovie only: it's what YouTube actually serves, so it skips a lossy re-encode.
4. **Where.** Default `~/Music/lipsync/`. Create it if needed.

If they said "just do it", use the defaults.

## Commands

The quickest way is the script in this skill's folder. It picks the right flags, names the file after the video, and prints `{"file", "duration", "title"}` as JSON:

```bash
python3 ~/.claude/skills/youtube-to-mp3/scripts/yt2audio.py "URL" [--section 0:45-1:30] [--format m4a] [--out ~/Music/lipsync]
```

The raw yt-dlp commands it runs, if you need to adjust something by hand:

Whole track, best quality MP3, named after the video title:

```bash
yt-dlp -x --audio-format mp3 --audio-quality 0 --no-playlist \
  -o "~/Music/lipsync/%(title)s.%(ext)s" "URL"
```

M4A instead (no re-encode): replace `--audio-format mp3 --audio-quality 0` with `--audio-format m4a`.

Only a section (here 0:45 to 1:30). `--force-keyframes-at-cuts` makes the cut land exactly:

```bash
yt-dlp -x --audio-format mp3 --audio-quality 0 --no-playlist \
  --download-sections "*0:45-1:30" --force-keyframes-at-cuts \
  -o "~/Music/lipsync/%(title)s [0m45-1m30].%(ext)s" "URL"
```

Then print the path of the file you made (`ls -t ~/Music/lipsync | head -3`) and its duration (`ffprobe -v error -show_entries format=duration -of csv=p=0 FILE`).

## If it fails

- `HTTP Error 403` / "Sign in to confirm you're not a bot" / "nsig extraction failed": yt-dlp is out of date. `brew upgrade yt-dlp` and retry once.
- "Video unavailable" / age-restricted / private: say so. Don't try to get around it with cookies or other workarounds unless the user asks.
- Don't loop on retries; report the error text.

## Next steps to mention

- To make a playback track with a metronome count-in for filming, and to sync the takes afterwards, use the **lipsync-sync** skill with this file.
- In iMovie: drag the file into the timeline's background-music well (or onto the timeline) so it plays under everything.

## A note on rights

This is for songs the user has the right to use: their own recording, a class project under fair use, or a track with a permissive license. Mention once, briefly, that publishing a video using a commercial song outside class (YouTube, TikTok, Instagram) can get it muted or taken down. Don't lecture.

## What it taught me about media or AI

*To fill in.*
