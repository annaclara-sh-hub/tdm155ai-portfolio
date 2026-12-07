---
title: The first two skills, made in class
description: Markdown to Word and a YouTube-to-MP3 converter, made in the week 6 class repo on October 14, the day of class.
kind: skills
---

# The first two skills, made in class

On October 14, week 6's class day, I made my first two Claude skills inside the class repo. Each skill is a `SKILL.md` saying when to use it and which choices to make, plus one script that does the repeatable part the same way every time. Each skill also has its own page on the class site.

## Markdown to Word (`md-to-docx`)

**What it does:** turns a Markdown file, or a whole folder of them, into Word documents (`.docx`) I can open in Word, Pages or Google Docs, or hand in. Headings, lists, tables, code, links, footnotes and images come through, and the title and author from the frontmatter become a title block.

- **How:** the script wraps pandoc and handles the parts that usually go wrong by hand: image paths relative to each file, folders converted with their structure kept, and the frontmatter kept or stripped.
- **Options:** a table of contents, and borrowing another Word file's fonts and styles.
- **Why I wanted it:** my class notes and drafts live in Markdown, but most things get handed in as Word documents.

I committed it and **pushed it to the class repo** as the branch `md-to-docx-skill`.

## YouTube to MP3 (`yt-to-mp3`)

**What it does:** saves the audio of a YouTube link (or Vimeo, SoundCloud and other sites yt-dlp supports) as an MP3, with the title and cover art embedded. It can keep just the stretch between two timestamps.

Its page says to download only what you have the right to use. This was the first version of the [youtube-to-mp3](youtube-to-mp3.md) skill the music video chain starts with. On October 28 I rewrote it as a personal skill in `~/.claude/skills/`, together with [beat-lyric-map](beat-lyric-map.md) and [lipsync-sync](lipsync-sync.md).

**Where they live:** `~/AI/tdm155ai-week-6/.agents/skills/md-to-docx/` (pushed) and `.agents/skills/yt-to-mp3/` (not committed), with their pages in `nextjs/content/skills/`.

## What it taught me about media or AI

*To fill in.*
