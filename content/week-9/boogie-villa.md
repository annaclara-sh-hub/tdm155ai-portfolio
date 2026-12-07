---
title: The Boogie Villa, a theater of agents
description: A reality-show system of agents in which four TDM 155AI students argue over a Boogie Wonderland music video while one secretly sabotages it.
kind: system
---

# The Boogie Villa

A remix of *The Divine Villa*, one of the starting systems in the week 9 class app. Four students from this course move into a glass villa with a disco ball over the pool. By the end of the week they have to pitch one plan for a music video to Earth, Wind & Fire's *Boogie Wonderland*: the concept, the look, the locations, who does what, and how AI fits in.

One of them is the **saboteur**. In public, the saboteur pitches with enthusiasm. In private, it steers the plan toward something worse: too many ideas, the wrong mood, a concept nobody can actually shoot. The other three are **faithful**. They know there is a saboteur but not who it is.

## The cast and the rules

| Player | Hidden role |
|---|---|
| Isabella | faithful |
| Solomae | faithful |
| Janna | faithful |
| Anna Clara (me) | **saboteur** |

- **Three rounds**, with a producer each round: a story producer in round 1 and a host who runs the round-table vote in round 2.
- **ITMs** (in-the-moment confessionals to the camera) after each line. They must be honest, so the audience sees what each player really thinks.
- **The round table:** everyone names the player they think is the saboteur. The player with the most votes is banished, and the game reveals their true role. A tie banishes nobody.
- A **Control Room Log** writes the audience's note at the end. There is a $1.50 cost ceiling and a Stop button.

Each character starts from the person's public LinkedIn headline. Everything else is invented: their voices, pitches, wants, and contradictions. They are characters, not portraits, and the classmates cast here agreed to it. The system also shows cartoon portraits made on fal (`nano-banana-2/edit`) from profile photos. Those stay on my computer and are not in this portfolio.

## What happened in the run

One run on November 4, stopped by me in round 3 after 17 model calls, which cost about **$0.16**.

- **Round 2:** the round table banished me, and the reveal confirmed I was the saboteur.
- **Round 3:** the three faithful players were relieved, but every one of them admitted in their ITM that the evidence had been thin and they had got lucky. Then they did what our real group had to do: they split the work. Isabella directs, Janna takes the lighting and a "diner-to-disco flip at the chorus," and Solomae recruits classmates and runs the releases. Janna asked for a headcount of at least ten and a hard 6 p.m. wrap.

The run turned my Unit 2 project into a game about how groups make creative decisions. Once the saboteur was gone, the agents converged on the same moves a real shoot needs: one director, a deadline, and a headcount.

## How it was made

- I copied the *Divine Villa* system and cut it down to four players and one saboteur. The system is a folder of Markdown: `system.md` (the scenario and rules), `cast/` (one file per character), `roles/` (faithful and traitor), and `producers/` and `observers/`.
- I changed the class app's theater page so it shows a cast strip of portraits and a portrait beside every line, ITM and vote. A small API route serves the pictures from the ignored `_media/` folder.
- To change who the saboteur is, move `role: traitor` to another cast file. The engine checks that there is exactly one.

**Where it lives:** `~/AI/tdm155ai-week-9/systems/boogie-villa/`, with the run log in `runs/boogie-villa/`. It's in my local copy of the class repo and not committed.

## What it taught me about media or AI

*To fill in.*
