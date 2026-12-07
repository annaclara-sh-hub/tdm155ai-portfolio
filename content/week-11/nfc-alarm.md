---
title: NFC alarm
description: An alarm that only turns off when you tap an NFC card placed across the room.
kind: ideas
status: idea
---

# NFC alarm

An alarm clock with no snooze button. The only way to turn it off is to tap an NFC card with your phone, and the card lives somewhere you have to get out of bed to reach: by the door, in the bathroom, next to the kettle.

## Why it needs the card

The week's test for a device: take the card away, and if the thing works just as well, the device isn't motivated yet. Here it fails the test in the right way. Without the card, the alarm can't be stopped at all. The tap is the move, and *where the card is* is the mechanic: the distance from the bed is the difficulty setting.

In terms of the deck, it's a **lock and key** (the card is the only key) combined with **movement and position** (you have to go to the key).

## How the card works

From the class's [card mechanics](https://github.com/tdm155ai/tdm155ai-week-11/blob/main/nfc-app/MECHANICS.md):

- **One-to-one:** one person, one card.
- **Card → our server → phone:** the card itself can't change. It holds a fixed link, something like `/alarm/stop?card=…`. A tap opens that link, and the server, not the card, decides what happens.
- **The tap as a trigger:** the request tells the alarm "the card was tapped, just now," and the alarm stops.

A link is the dependable option, since it opens on both iPhone and Android with no app installed.

## To build

*To fill in as I build it:* where the alarm sound plays (a laptop page reached by the phone through a tunnel, or the phone itself), how the stop link is kept secret so a bookmark can't cheat, and what the morning looks like after the tap. The class's `nfc-tools` write the link onto the card and can lock it, and `nfc-app` is a starting point for the page the tap lands on.

## What it taught me about media or AI

*To fill in.*
