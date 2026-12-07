---
title: Scrap or foot, a footnote detector
description: A tool in the class notebook app that finds where a draft drifts, turns worthwhile asides into footnotes, and in academic mode suggests writers to put claims in conversation with.
kind: app
---

# Scrap or foot

Week 5's class app was a notebook: a place to dictate, transcribe and keep notes for a project. I asked Claude which extension would be most useful and built one on my own branch, `anna-claras-footnote-detector`, on October 7.

**The problem it solves:** my drafts drift. A good aside ends up in the middle of an argument, or a paragraph belongs in a different paper entirely.

## How it works

1. Open **/footnotes** and pick a note from the notebook, or paste a draft.
2. A text model works out the draft's main line, then flags each passage that steps off it:
   - **Foot:** an aside worth keeping, such as a source, a qualification or a good tangent. The main text reads better without it, but a reader would be glad to find it as a footnote.
   - **Scrap:** off-topic or part of a different piece. Cut it here, but keep it for later.
3. I decide each one, preview the rebuilt draft with Markdown footnotes, and save it as a new note. **The original is never changed.**

## Academic mode

My second request: footnotes should work like academic ones and put my writing in conversation with other writers. In academic mode the model also flags **claims worth citing**. For each, it suggests one to three real works that agree with the claim, extend it, complicate it or disagree with it, and it prefers the writers I'm already reading.

Because a wrong citation is worse than none, every suggested source is **looked up in OpenAlex and Open Library** before it can reach a footnote. Sources that are found get a tick and a link. Unfound ones are unticked, and if I include them anyway they're marked *[not verified]* in the draft.

## How it was made

Two commits, about 830 lines, with tests:
- `lib/footnotes.mjs`: the prompts and the model call
- `lib/footnote-text.mjs`: placing each passage and rebuilding the draft
- `lib/sources.mjs`: checking citations
- the `/footnotes` page and its API route

It uses the model set in `FOOTNOTE_MODEL`, on OpenRouter.

**Where it lives:** `~/AI/tdm155ai-week-5`, branch `anna-claras-footnote-detector`, committed locally and not pushed.
