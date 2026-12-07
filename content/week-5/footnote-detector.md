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

## What it taught me about AI

**It wasn't useful, and I never used it on a real draft.** Its choices of what to move into a footnote looked close to random, so I couldn't trust any of them.

At first I put that down to AI being bad at meaning. That's not quite right. Language models are good at meaning in the general sense: they can tell which sentences are about the same thing and summarize what a paragraph says. What they're bad at is the judgement this tool needed: deciding which passages matter **to my argument**. Whether a paragraph is the point or an aside depends on what I'm trying to say, and that intention mostly isn't on the page, especially in a draft. The model had to guess my main line before it could judge anything else, so one wrong guess threw off every call after it. There was also nothing to check its calls against. The citations could be verified in OpenAlex, but "is this a tangent?" has no database, so the tool couldn't catch its own bad calls.

**What it was good at was building the tool.** The page, the API, the citation checks and the tests all worked on the first day, because each one had a clear spec and could be tested. That changed where I point AI: building the software around my work, not making the judgements inside it. It's why I put my effort into improving my own note-taking app, [Anna's note-taker](https://github.com/annaclarita/annas-notetaker), instead of a feature that decides what my writing means. That app is now becoming a website.

## How it was made

Two commits, about 830 lines, with tests:
- `lib/footnotes.mjs`: the prompts and the model call
- `lib/footnote-text.mjs`: placing each passage and rebuilding the draft
- `lib/sources.mjs`: checking citations
- the `/footnotes` page and its API route

It uses the model set in `FOOTNOTE_MODEL`, on OpenRouter.

**Where it lives:** `~/AI/tdm155ai-week-5`, branch `anna-claras-footnote-detector`, committed locally and not pushed.
