# TDM 155AI Portfolio

Anna Clara Silva Hofstadler's work for TDM 155AI, *Making Stuff in the Age of AI*, Fall 2026, weeks 1–12.

## Where to start

- **Read it as Markdown:** [`content/README.md`](content/README.md), then each week's folder, `content/week-1/` through `content/week-12/`. Each week's `README.md` says what the assignment asked for and what I made, and links to that week's pages.
- **Run it as a site:** Node 22 or newer, then:

  ```sh
  cd nextjs
  npm install
  npm run dev -- --port 3155
  ```

  Then open http://localhost:3155.

## The main pieces

- **Unit 2, the first project:** a *Boogie Wonderland* lip-sync music video (weeks 4–8). The full context repository is [boogie-wonderland-music-video](https://github.com/annaclara-sh-hub/boogie-wonderland-music-video).
- **The final project:** [HumanTest](content/week-12/humantest.md), an installation that interrogates visitors to decide if they're human or AI. Its repository is [HumanTest](https://github.com/annaclara-sh-hub/HumanTest).

## Layout

| Folder | What's in it |
|---|---|
| `content/` | All the writing, one folder per week |
| `nextjs/` | The site that renders it. Images are in `nextjs/public/media/`, and the week 2 game is in `nextjs/public/game/` |
| `tools/` | Scripts that generate pages, such as the week 4 inspiration board |

**Not in this repository:** the week 2 game's face photos (`nextjs/public/game/faces/`). They're my floormates' roster photos, so they stay on my computer, and without them the game shows no faces.
