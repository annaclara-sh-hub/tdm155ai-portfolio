// THE TWELVE-CD ARCHIVE: the one place for presentation settings and media slots.
//
// Facts and prose live in content/week-N/*.md. This file only says how each week looks and sounds, and where its
// media files are. Every media slot has a `status`:
//
//   "real"         a file that documents the work (it exists in nextjs/public/)
//   "placeholder"  nothing real yet. The site draws a hatched, labelled panel instead, never a fake image.
//   "generated"    drawn by the site itself (covers, placeholder music), not documentation of the work
//
// To swap something in: put the file under nextjs/public/, set `src` to its path and `status` to "real".
//
//   soundtrack.src   an audio file you have the rights to (mp3/m4a/ogg). While it's null, the CD plays an
//                    original loop generated in the browser (see app/components/shell/audio.js).
//                    e.g. soundtrack: { src: "/audio/week-4.mp3", start: 62, title: "Boogie Wonderland",
//                    composer: "Earth, Wind & Fire", status: "real" }. Only the first 10 seconds play, from
//                    `start` (seconds into the file, default 0).
//   cover.src        a square image for the front cover. While it's null, the cover is drawn on a canvas.

const P = "placeholder";

export const cds = [
  {
    n: 1, week: "week-1", date: "Sep 9", era: "Discovery",
    album: "The Image Machine", artist: "Archives, transcribed",
    color: "#D99D35",
    palette: { bg: "#FFF6E3", ink: "#1B2A6B", accent: "#2F5BFF", accent2: "#FF8FB1", paper: "#FFFDF6", glow: "#FFD25A" },
    soundtrack: { src: null, title: "Machine Reading (placeholder loop)", composer: "Generated in the browser", status: "generated" },
    cover: { src: null, status: "generated" },
    assets: {
      classExperiment: { src: null, status: P, alt: "The class's in-class experiment: twelve models given \"an artist\" and \"a performer\". Not my work, shown as context. Add images only if the class shares them." },
    },
  },
  {
    n: 2, week: "week-2", date: "Sep 16", era: "Discovery",
    album: "Prompt Me Again", artist: "Thayer 3 Faces",
    color: "#E66C48",
    palette: { bg: "#FFF1E0", ink: "#14213D", accent: "#1FB5AC", accent2: "#2948D6", paper: "#FFF8EE", glow: "#FF7A4D" },
    soundtrack: { src: null, title: "Batch Prompt Boogie (placeholder loop)", composer: "Generated in the browser", status: "generated" },
    cover: { src: null, status: "generated" },
    assets: {
      // The real game uses roster photos that stay off git (nextjs/public/game/faces/). The showcase never loads them.
      gameScreens: { src: null, status: P, alt: "Screenshots of Thayer 3 Faces with the faces blurred. The mockups below use drawn silhouettes instead of the roster photos." },
    },
  },
  {
    n: 3, week: "week-3", date: "Sep 23", era: "Return to analog",
    album: "No AI, Just Light", artist: "Tools of the AV trade",
    color: "#B66F48",
    palette: { bg: "#2A1D16", ink: "#F3E6CF", accent: "#E8A64A", accent2: "#B5463A", paper: "#F1E4CC", glow: "#FFB866" },
    soundtrack: { src: null, title: "Amber Hour (placeholder loop)", composer: "Generated in the browser", status: "generated" },
    cover: { src: null, status: "generated" },
    assets: {
      stillA: { src: null, status: P, alt: "Shot A: the first of the two contrasting shots" },
      stillB: { src: null, status: P, alt: "Shot B: the second shot, in contrast" },
      reference: { src: null, status: P, alt: "The frame I was recreating (if the light challenge)" },
      setup: { src: null, status: P, alt: "Photo of the lighting or camera setup" },
      tutorialA: { src: null, status: P, alt: "Tutorial or scene 1 (video)" },
      tutorialB: { src: null, status: P, alt: "Tutorial or scene 2 (video)" },
    },
  },
  {
    n: 4, week: "week-4", date: "Sep 30", era: "Creative production",
    album: "Boogie Wonderland", artist: "Memes and an inspiration board",
    color: "#E6A6B7",
    palette: { bg: "#1A0B24", ink: "#FFE9F3", accent: "#FF4FA3", accent2: "#FF9A1F", paper: "#2A1238", glow: "#C77DFF" },
    soundtrack: { src: null, title: "Mirrorball Sketch (placeholder loop)", composer: "Generated in the browser", status: "generated" },
    cover: { src: null, status: "generated" },
    assets: {},
  },
  {
    n: 5, week: "week-5", date: "Oct 7", era: "Creative production",
    album: "Behind the Green Screen", artist: "Research",
    color: "#6A9C82",
    palette: { bg: "#EDEAE0", ink: "#1E2B26", accent: "#22B04B", accent2: "#A88BC7", paper: "#FAF7EE", glow: "#3CDB6C" },
    soundtrack: { src: null, title: "Key It Out (placeholder loop)", composer: "Generated in the browser", status: "generated" },
    cover: { src: null, status: "generated" },
    assets: {
      greenScreenVideo: { src: null, status: P, alt: "The green screen session, probably as a funny edit. The videos are still to come." },
      studioPhotos: { src: null, status: P, alt: "Photos from the studio session" },
    },
  },
  {
    n: 6, week: "week-6", date: "Oct 14", era: "Creative production",
    album: "The Skill Factory", artist: "Skills for making a music video",
    color: "#B3A0D7",
    palette: { bg: "#1D2350", ink: "#EEF0FF", accent: "#E9FF4A", accent2: "#FF9ECF", paper: "#262E66", glow: "#B3A0D7" },
    soundtrack: { src: null, title: "Instruction Manual (placeholder loop)", composer: "Generated in the browser", status: "generated" },
    cover: { src: null, status: "generated" },
    assets: {
      filterBeforeAfter: { src: null, status: P, alt: "A frame of my own footage before and after the Boogie filter" },
    },
  },
  {
    n: 7, week: "week-7", date: "Oct 21", era: "Creative production",
    album: "Cut to the Beat", artist: "Building the editor, planning the shoot",
    color: "#D77A54",
    palette: { bg: "#120C0B", ink: "#F6EADB", accent: "#FF5A2A", accent2: "#C7C9CF", paper: "#1E1513", glow: "#D7263D" },
    soundtrack: { src: null, title: "Downbeat Edit (placeholder loop)", composer: "Generated in the browser", status: "generated" },
    cover: { src: null, status: "generated" },
    assets: {
      laptopTest: { src: null, status: P, alt: "The laptop test video: one of us \"held\" on a laptop screen. It looked really bad." },
      faceTime: { src: null, status: P, alt: "A screenshot from the FaceTime planning call (choreography and costumes)" },
      vsSections: { src: "/media/week-7/video-studio/sections.jpg", status: "real", alt: "Video Studio, song sections (Nov 7)" },
      vsTimeline: { src: "/media/week-7/video-studio/timeline.jpg", status: "real", alt: "Video Studio, a section's timeline (Nov 7)" },
      vsLook: { src: "/media/week-7/video-studio/look.jpg", status: "real", alt: "Video Studio, one shot's settings (Nov 7)" },
      vsOverview: { src: "/media/week-7/video-studio/overview.jpg", status: "real", alt: "Video Studio, the whole project (Nov 7)" },
      vsFill: { src: "/media/week-7/video-studio/fill.jpg", status: "real", alt: "Video Studio, Ask Claude to fill (Nov 7)" },
      vsFillResult: { src: "/media/week-7/video-studio/fillresult.jpg", status: "real", alt: "Video Studio, the fill's result and Claude's questions (Nov 7)" },
    },
  },
  {
    n: 8, week: "week-8", date: "Oct 28", era: "Creative production",
    album: "Off the Record", artist: "Finishing the music video",
    color: "#8E9DBD",
    palette: { bg: "#0F1630", ink: "#F4E9DA", accent: "#E8A0B4", accent2: "#8C2F3F", paper: "#F4E9DA", glow: "#8E9DBD" },
    soundtrack: { src: null, title: "Late Shift (placeholder loop)", composer: "Generated in the browser", status: "generated" },
    cover: { src: null, status: "generated" },
    assets: {
      finishedVideo: { src: null, status: P, alt: "Boogie Wonderland, the finished cut (4:20). In the context repository's media release; content/week-8/reflection.md still says PASTE_VIDEO_ID." },
      reflectionVideo: { src: null, status: P, alt: "The six-minute reflection video" },
      episode1: { src: null, status: P, alt: "Interview episode 1, not recorded yet" },
      episode2: { src: null, status: P, alt: "Interview episode 2, not recorded yet" },
      episode3: { src: null, status: P, alt: "Interview episode 3, not recorded yet" },
    },
  },
  {
    n: 9, week: "week-9", date: "Nov 4", era: "Systems and interaction",
    album: "Everybody's Watching", artist: "The Boogie Villa",
    color: "#CB4648",
    palette: { bg: "#0B0607", ink: "#FFF6EE", accent: "#FF2E63", accent2: "#F5C542", paper: "#1A0D10", glow: "#CB4648" },
    soundtrack: { src: null, title: "Round Table Sting (placeholder loop)", composer: "Generated in the browser", status: "generated" },
    cover: { src: null, status: "generated" },
    assets: {},
  },
  {
    n: 10, week: "week-10", date: "Nov 11", era: "Systems and interaction",
    album: "Touch the Sound", artist: "Musical gloves",
    color: "#8AC8BC",
    palette: { bg: "#05070A", ink: "#E6FFF9", accent: "#5CF2D6", accent2: "#A77BFF", paper: "#0C1216", glow: "#8AC8BC" },
    soundtrack: { src: null, title: "Open Palm (placeholder loop)", composer: "Generated in the browser", status: "generated" },
    cover: { src: null, status: "generated" },
    assets: {
      glovesVideo: { src: null, status: P, alt: "A video of the musical gloves being played. There isn't one yet: the gloves are a first version." },
    },
  },
  {
    n: 11, week: "week-11", date: "Nov 18", era: "Systems and interaction",
    album: "Insert Coin", artist: "An NFC alarm & Pitch Snake",
    color: "#E3C45C",
    palette: { bg: "#140B3A", ink: "#FFF7D6", accent: "#FFD400", accent2: "#E8283C", paper: "#1F1458", glow: "#2E5BFF" },
    soundtrack: { src: null, title: "Credit Feed (placeholder loop)", composer: "Generated in the browser", status: "generated" },
    cover: { src: null, status: "generated" },
    assets: {
      alarmMock: { src: null, status: P, alt: "Photos or video of the NFC alarm. It's a concept: not built yet." },
      walkthrough: { src: null, status: P, alt: "The short video talking through Pitch Snake" },
    },
  },
  {
    n: 12, week: "week-12", date: "Dec 2 – Dec 14", era: "Synthesis",
    album: "The Human Test", artist: "Final project, HumanTest",
    color: "#D6B6A5",
    palette: { bg: "#F4EEE4", ink: "#140F10", accent: "#6E1424", accent2: "#00E0FF", paper: "#FBF8F2", glow: "#D6B6A5" },
    soundtrack: { src: null, title: "Within Range (placeholder loop)", composer: "Generated in the browser", status: "generated" },
    cover: { src: null, status: "generated" },
    assets: {
      installationDoc: { src: null, status: P, alt: "Documentation of HumanTest in the Learning Lab green screen room" },
      observerView: { src: null, status: P, alt: "The /observer split screen from the skeleton app" },
    },
  },
];

export const archive = {
  title: "The Twelve-CD Archive",
  author: "Anna Clara Silva Hofstadler",
  course: "TDM 155AI · Making Stuff in the Age of AI",
  term: "Fall 2026",
};

export function cdByWeek(week) {
  return cds.find((cd) => cd.week === week) || null;
}

export function cdNumber(n) {
  return String(n).padStart(2, "0");
}
