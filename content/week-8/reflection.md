---
title: Reflection on planning and filming
description: How the Boogie Wonderland video went from a song map to a shoot, what broke, and what I'd do differently.
kind: reflection
---

# Reflection: planning and filming the music video

*To write. The prompts below are the questions a podcast host is likely to ask, so answering them here is also interview prep.*

## The finished piece

![Boogie Wonderland, finished cut](https://www.youtube.com/watch?v=PASTE_VIDEO_ID)

## Planning

- What I set out to make, and how that changed from the [week 4 board](../week-4/inspiration-board.md) to the [week 5 pack](../week-5/context-pack-ideas.md).
- How the song map turned into a shot list.
- What I planned that I didn't film, and why.

## Filming

- The shoot: where, when, who, and how many takes.
- What the playback-and-count-in workflow changed on set.
- What broke: a take that wouldn't sync, a frame-rate surprise, a location problem. And the fix.

### Notes for this section: the full disk (November 6)

*Draft notes to rewrite in my own words.*

- **The YouTube video wouldn't download.** My Mac had about 0.5 GB free out of 228 GB. A download needs room for the video plus temporary pieces, and when the disk fills the downloader stops partway or fails without saying why. A 2 GB Chrome download for DaVinci Resolve was stuck halfway in Downloads, taking up the space that was left.
- **The videos wouldn't preview either.** Same cause. Playing a clip needs scratch space on the disk: the browser caches the video, and Video Studio makes thumbnails and filmstrips. With no room, previews stay blank. The Video Studio server had also stopped running, so nothing in the app could load.
- **Why it happened:** the space went to things I wasn't thinking of as "files": a 13 GB Photo Booth library, the Claude app's 9 GB virtual machine disk, 3 GB of app caches and a half-finished 2 GB download. Each test render, download and transcription used a little more.
- **The fix:** free space first (Photo Booth library, reset Claude's VM disk, cancel the stuck download, empty the Trash), then retry. Lesson: check free space before a shoot day or a big download, and keep about 15 GB free while editing video.
- **A smaller lesson:** I found that a tool that fails "silently" is worse than one that fails loudly. Neither the download nor the preview said "your disk is full".

### Notes: "localhost refused to connect"

*Draft notes to rewrite in my own words.*

- **What I saw:** sometimes refreshing Video Studio or my portfolio site gave Chrome's "This site can't be reached. localhost refused to connect (ERR_CONNECTION_REFUSED)".
- **What it means:** `localhost` is my own Mac. The page isn't on the internet; a small program (a server) on my laptop makes it. "Refused" means that program wasn't running at that moment, so Chrome knocked and nobody answered. The page itself was fine.
- **Why the server stopped:** it only runs while something keeps it going. It stopped when the Claude session or terminal that started it ended, when the Mac restarted or slept for long, and probably when the disk filled up and it crashed. A refresh asks the server again, and that's when the error appears; a page that was already open keeps showing until then.
- **The fix:** start it again (double-click `Video Studio.command`, or ask Claude to start it), then refresh.

### Notes: "fal error 422: Failed to load the video file"

*Draft notes to rewrite in my own words.*

- **What I saw:** the AI effect "Restyle the look" on MVI_6105 (a 4-second take, $0.04) failed with *"fal error 422: Failed to load the video file. Please ensure the file is not corrupted and is in a supported format."*
- **What 422 means:** the request reached fal and was understood, but the model couldn't use what it was sent. In this case, the video. My original file was fine, and nothing was wrong with my key or credit.
- **The real cause was the sound track.** Restyle's model (Decart's Lucy) can't open a video that contains audio, and its error message doesn't say so. The app sent the clip with the camera's sound, so the model said "failed to load".
- **How we found it:** we made three versions of the same 4-second clip and sent each one to the model: the same as before, the same with no sound, and a differently encoded version with sound. Only the silent one worked. The same file with sound worked fine on the cartoon effect's model (Kling), so it was never "corrupted"; one model just couldn't read it.
- **A wrong guess on the way:** first we blamed a colour setting. The G7X records "full-range" colour, and the app was passing that through without noticing. Fixing it was harmless, but the next paid test still failed, which showed the guess was wrong. Testing several versions side by side is what found the real answer.
- **The fix:** effects that don't keep sound (Restyle, Smooth slow motion) are now sent the picture only. The re-run worked and costs the same $0.04.
- **Lessons:** an error that says "corrupted or unsupported format" can mean "this model doesn't accept something in an otherwise normal file". A plausible explanation isn't a confirmed one until a test proves it. And for 4 cents a try, testing was cheaper than guessing.

### Notes: the limits of making an app that runs in Chrome

*Draft notes to rewrite in my own words.*

I built two kinds of "app in Chrome": Video Studio, a local app at localhost that Chrome only displays, and the Sync Board, a shared page hosted on claude.ai. Each has limits:

- **A local app needs its engine running.** Video Studio's real work (ffmpeg for cutting and converting, Whisper for transcribing, yt-dlp for downloading) happens in a program on my Mac, not in Chrome. If that program isn't running, the page can't load ("refused to connect").
- **It only exists on my laptop.** My partner can't open my localhost link; it means "this computer" on whatever computer you type it into. That's why the shared part had to be a separate hosted page.
- **A web page can't touch my files on its own.** For safety, Chrome only lets a page see files I drop or pick myself. So on the Sync Board each of us drops our own copies of the song and takes, and a refresh forgets them. Only the timings are shared.
- **A web page can't run editing tools.** No ffmpeg or Whisper inside Chrome, so the shared board can line up and trim but can't render, convert or transcribe. Those stay in the local app.
- **Chrome can't play every video.** Some camera and phone formats (for example HEVC or ProRes .mov files) don't preview in a browser and have to be converted first, which brings it back to the local app.
- **It shares the computer's limits.** When the disk was full, downloads, previews and the server itself all failed, because the browser and the server both need disk space to work.
- **Updates need a refresh.** When the app's code changes, everyone has to reload to get it, and a reload means dropping the files back in.

### Notes: the export that kept failing (November 7)

*Draft notes to rewrite in my own words.*

- **What I saw:** when I finished editing and clicked "Render the whole video", it failed twice with *"ffmpeg failed: Nothing was written into output file, because at least one of its streams received no packets."* Short section renders had worked all week, so it only showed up on the whole song.
- **How the export works:** the app renders every shot as its own small video, joins them in order (with the transitions mixed in between), then lays the text and designs and the song on top. The error came from the joining step: all 91 pieces rendered fine, and the join produced nothing.
- **The real cause:** at 3:51 there was a hairline gap, 0.06 seconds (two frames), between two shots, right before a "fade to white" transition. Plain cuts and transitions join pieces differently, and after joining that tiny black piece the video ended up counting time in different units than the next shot. The transition can only blend two clips that count time the same way, so it refused, and ffmpeg wrote an empty file. Its error message describes the symptom (no output), not the cause.
- **How we found it:** first we checked whether any shot asked for footage the clip didn't have. None did. Then we re-ran the export on a copy of the project with logging, which showed the failing step, rendered only 3:48 to 4:00 to reproduce it in a few seconds, and tried variations of the join until one worked. The detailed ffmpeg message finally named the problem: the two inputs' "timebases" didn't match.
- **The fix:** after every plain join the app now resets the timing to 30 frames per second, so the next transition always gets matching inputs.
- **A second problem behind the first:** with the join fixed, the export got further but would have taken about an hour. Each of my 56 text and design overlays was being processed for the full 4 minutes 49 seconds, even though each is only on screen for a few seconds. Now each one only runs while it's visible. Rendering the same 20 seconds both ways gave pixel-identical frames, 23 seconds instead of 69, and the whole song exported in about 4½ minutes.
- **The ending:** the export ran to the end of the song, so the last 30 seconds were black with music. I wanted it to fade to black after 4:15, so we cut it where my last shot ends (4:19.7), and faded the picture and the music out over those last 4.7 seconds.
- **Lessons:** small mistakes in the edit (a two-frame gap I couldn't see) can break the export in ways that never show up in short test renders, so export the whole thing early, not just on the deadline. When a tool fails, shrink the problem until it fails in seconds instead of minutes. And "it works" isn't the same as "it works in reasonable time": a correct export that takes an hour is its own bug.

## What I can do now that I couldn't in September

-

## What the tools did and what I did

- **Claude:** wrote the skill scripts, the Video Studio app, and these page drafts.
- **Me:** *to fill in.* The concept, the references, the performance, the filming, and the edit decisions.

## Credits

- *Boogie Wonderland*, Earth, Wind & Fire with The Emotions (1979).
- Cast and crew:
- Tools: Canon G7X, iMovie, Claude Code, and the week 6 skills.

## What it taught me about media or AI

*To fill in.*
