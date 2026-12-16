---
title: "The Boogie Villa: After Dark"
description: "The werewolf extension of the Boogie Villa: seven players, two saboteurs who cut a player every night, an Editor, a Stylist, and a seat I can play live."
kind: system
---

# The Boogie Villa: After Dark

A werewolf remix of [The Boogie Villa](boogie-villa.md), built in December. The first villa had one saboteur, and an agent decided most of what happened. In *After Dark*, every rule is code: the game counts the votes, the reveals come from the role files, and no model or producer decides who leaves. It runs on a new kind of system in the class app, `kind: werewolf`.

## The roles

The roles are dealt at random every game:

| Role | How many | At night |
|---|---|---|
| Saboteur | 2 (they know each other) | cut one player |
| Editor | 1 | learns whether one player is a saboteur |
| Stylist | 1 | protects one player (not themself, not twice running) |
| Faithful | 3 | sleeps |

## A day and a night

1. **Day:** each player speaks twice by the pool.
2. **Round table:** a private vote. The most votes is banished and their role revealed; a tie banishes nobody.
3. **Night:** the saboteurs pick a cut, the Editor checks someone, the Stylist protects someone.
4. **Morning:** the cut lands unless the player was protected, and their role is revealed.

The faithful win when both saboteurs are gone. The saboteurs win when they are as many as everyone else. The game lasts at most five days.

## Playing it live

The big change is **You play**: I can take a seat. While the game runs I see only what my player sees: the public scene, my own role, my ITMs and votes, and my night results. When it's my turn, a box appears where I type my line, add an ITM, vote, and make my night move. When the game ends, the whole control room opens: every role, ITM, vote and night move. Picking **Nobody** watches seven AI players instead.

## The cast

Isabella, Solomae, Janna and Anna Clara are the four classmates from the first villa, now with no fixed role. **Ravi, Bea and Theo are invented** (not real people), so the game has enough players for werewolf.

## The test game

On December 7 I took my own seat and was dealt **Stylist**. Isabella opened by pitching a disco ball drop, and her ITM revealed she was the Editor. My first line by the pool was "hhmm i dont know who to trust." In their ITMs, Bea and Theo confirmed to the camera that they were the two saboteurs, while saying "no bad ideas" in public. By the second speech the group had locked a diner as the location. I stopped the game at my second turn, still on day 1.

## How it was made

- A new game engine, `nextjs/lib/theater/werewolf.mjs`, deals the roles, runs the days and nights, counts the votes and checks for a winner.
- A seat view (`Seat.jsx`) shows only one player's information, and a stage view (`Stage.jsx`) shows the scene.
- The system is a folder of Markdown like the first villa, plus a `roles/` folder with one file per role.
- Cost: about 25 model calls a day for seven players, with a $3.00 ceiling. **Rehearse** runs the flow for free with stand-in lines.

**Where it lives:** `~/AI/tdm155ai-week-9/systems/werewolf-villa/`, in my local copy of the class repo, not committed.
