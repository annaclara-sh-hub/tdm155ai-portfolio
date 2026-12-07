---
title: Thayer 3 Faces, a names-to-faces game
description: A game for learning the first names of everyone on my floor, built from the Thayer 3 roster.
kind: game
---

# Thayer 3 Faces

**[Play the game →](/game/index.html)**

A browser game for learning the names of the 33 people on my floor, built from the Thayer 3 roster. It uses each person's photo and the first name they go by: the name in quotes on the roster, so Corvus, Lucas, Jake, Sam and Abby rather than their legal first names.

## How it plays

- **Pick the name:** a face and four names. Keys 1–4 answer and Enter goes to the next one.
- **Pick the face:** a name and four faces.
- **Type the name:** a face and a text box. Capitals and accents don't count.
- **Study:** everyone in a grid. Tap a card to hide its name and quiz yourself.

Everyone comes up once per round. Anyone you miss comes back three turns later, and the round ends when you've named everyone correctly. The end screen lists who took more than one try.

## How it was made

1. The roster is a two-page PDF printed from First-year Forms. I pulled the 34 photos and the names out of it with `pypdf`.
2. Photos and names were matched by their position on the page, not by the order they appear in the file. The check: when a name has an extra line (pronouns, a two-line surname), its photo sits lower by the same amount. Matayo has no photo on the roster, so he only appears as a wrong option in *Pick the name*.
3. The game is one HTML file with no server and no libraries. It remembers your best streak and last mode in the browser.

## From the archive to the floor

The first plan was to build this from the 152 people in my [week 1 transcriptions](../week-1/README.md) of the Department of Social Relations reports. The archive has names but almost no faces, so I switched to a set where every face and name comes from the same source.

## Privacy

The photos are my floormates' and come from an internal Harvard roster. They stay on this computer (`nextjs/public/game/faces/` is kept out of git). Leave them out of anything shared, including the context repository, unless everyone has agreed.

## What it taught me about media or AI

*To fill in.*
