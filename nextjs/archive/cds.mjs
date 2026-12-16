// THE TWELVE-CD ARCHIVE: the one place for presentation settings and media slots.
//
// Facts and prose live in content/week-N/*.md. This file only says how each week looks and sounds, and where its
// media files are. Every media slot has a `status`:
//
//   "real"         a file that documents the work (it exists in nextjs/public/)
//   "placeholder"  nothing real yet. The site renders nothing for it, never a fake image.
//   "generated"    drawn by the site itself (covers, placeholder music), not documentation of the work
//
// To swap something in: put the file under nextjs/public/, set `src` to its path and `status` to "real".
//
//   soundtrack.src   an audio file you have the rights to (mp3/m4a/ogg). While it's null, the CD plays an
//                    original loop generated in the browser (see app/components/shell/audio.js).
//                    e.g. soundtrack: { src: "/audio/week-4.mp3", start: 62, title: "Boogie Wonderland",
//                    composer: "Earth, Wind & Fire", status: "real" }. A song file plays for 30 seconds from `start`
//                    (seconds into the file, default 0); a generated loop plays for 10. The files in public/audio/
//                    are 30-second clips already cut at the right place, so they need no `start`.
//   cover.src        a square image for the front cover. While it's null, the cover is drawn on a canvas.

const P = "placeholder";

export const cds = [
  {
    n: 1, week: "week-1", date: "Sep 9", era: "Discovery",
    album: "The Image Machine", artist: "Archives, transcribed",
    color: "#D99D35",
    palette: { bg: "#FFF6E3", ink: "#1B2A6B", accent: "#2F5BFF", accent2: "#FF8FB1", paper: "#FFFDF6", glow: "#FFD25A" },
    soundtrack: { src: "/audio/week-1.mp3", title: "The Moment", composer: "Tame Impala", status: "real" },
    cover: { src: null, status: "generated" },
    assets: {},
  },
  {
    n: 2, week: "week-2", date: "Sep 16", era: "Discovery",
    album: "Prompt Me Again", artist: "Thayer 3 Faces",
    color: "#E66C48",
    palette: { bg: "#FFF1E0", ink: "#14213D", accent: "#1FB5AC", accent2: "#2948D6", paper: "#FFF8EE", glow: "#FF7A4D" },
    soundtrack: { src: "/audio/week-2.mp3", title: "Streetwise", composer: "Chris Rainbow", status: "real" },
    cover: { src: null, status: "generated" },
    assets: {
      // The real game uses roster photos that stay off git (nextjs/public/game/faces/). The showcase never loads them.
    },
  },
  {
    n: 3, week: "week-3", date: "Sep 23", era: "Return to analog",
    album: "No AI, Just Light", artist: "Tools of the AV trade",
    color: "#B66F48",
    palette: { bg: "#2A1D16", ink: "#F3E6CF", accent: "#E8A64A", accent2: "#B5463A", paper: "#F1E4CC", glow: "#FFB866" },
    soundtrack: { src: "/audio/week-3.mp3", title: "The First Taste", composer: "Fiona Apple", status: "real" },
    cover: { src: null, status: "generated" },
    assets: {
      reference: { src: "/media/week-3/reference.jpg", status: "real", alt: "The reference still: a woman with her eyes closed, warm light falling across her face" },
      unedited: { src: "/media/week-3/unedited.jpg", status: "real", alt: "My shot straight out of the camera, in my dorm under red and purple LEDs" },
      process: { src: "/media/week-3/process.jpg", status: "real", alt: "Friends holding a red sheet and a phone light toward my face to shape the light" },
      final: { src: "/media/week-3/final.jpg", status: "real", alt: "The finished shot, graded cool and desaturated to match the reference" },
      class1: { src: "/media/week-3/class-1.jpg", status: "real", alt: "In-class lighting activity: a classmate lit with colored light, portrait 1 of 6" },
      class2: { src: "/media/week-3/class-2.jpg", status: "real", alt: "In-class lighting activity: a classmate lit with colored light, portrait 2 of 6" },
      class3: { src: "/media/week-3/class-3.jpg", status: "real", alt: "In-class lighting activity: a classmate lit with colored light, portrait 3 of 6" },
      class4: { src: "/media/week-3/class-4.jpg", status: "real", alt: "In-class lighting activity: a classmate lit with colored light, portrait 4 of 6" },
      class5: { src: "/media/week-3/class-5.jpg", status: "real", alt: "In-class lighting activity: a classmate lit with colored light, portrait 5 of 6" },
      class6: { src: "/media/week-3/class-6.jpg", status: "real", alt: "In-class lighting activity: a classmate lit with colored light, portrait 6 of 6" },
    },
  },
  {
    n: 4, week: "week-4", date: "Sep 30", era: "Creative production",
    album: "Boogie Wonderland", artist: "Memes and an inspiration board",
    color: "#E6A6B7",
    palette: { bg: "#1A0B24", ink: "#FFE9F3", accent: "#FF4FA3", accent2: "#FF9A1F", paper: "#2A1238", glow: "#C77DFF" },
    soundtrack: { src: "/audio/week-4.mp3", title: "Boogie Wonderland", composer: "Earth, Wind & Fire", status: "real" },
    cover: { src: null, status: "generated" },
    assets: {},
  },
  {
    n: 5, week: "week-5", date: "Oct 7", era: "Creative production",
    album: "Behind the Green Screen", artist: "Research",
    color: "#6A9C82",
    palette: { bg: "#EDEAE0", ink: "#1E2B26", accent: "#22B04B", accent2: "#A88BC7", paper: "#FAF7EE", glow: "#3CDB6C" },
    soundtrack: { src: "/audio/week-5.mp3", title: "Descobridor dos Sete Mares", composer: "Tim Maia", status: "real" },
    cover: { src: null, status: "generated" },
    assets: {
      greenScreenDance: { src: "/media/week-5/dancing-green-screen.gif", status: "real", alt: "Two of us dancing in front of the studio green screen" },
      flying1: { src: "/media/week-5/flying-1.jpg", status: "real", alt: "Flying attempt 1: a friend in a green bodysuit lifts me while another friend watches" },
      flying2: { src: "/media/week-5/flying-2.jpg", status: "real", alt: "Flying attempt 2: I lie back across the friend in the green bodysuit, one arm up" },
      flying3: { src: "/media/week-5/flying-3.jpg", status: "real", alt: "Flying attempt 3: the friend in the green bodysuit holds me up, arms out like flying" },
    },
  },
  {
    n: 6, week: "week-6", date: "Oct 14", era: "Creative production",
    album: "The Skill Factory", artist: "Skills for making a music video",
    color: "#B3A0D7",
    palette: { bg: "#1D2350", ink: "#EEF0FF", accent: "#E9FF4A", accent2: "#FF9ECF", paper: "#262E66", glow: "#B3A0D7" },
    soundtrack: { src: "/audio/week-6.mp3", title: "I Wish", composer: "Skee-Lo", status: "real" },
    cover: { src: null, status: "generated" },
    assets: {},
  },
  {
    n: 7, week: "week-7", date: "Oct 21", era: "Creative production",
    album: "Cut to the Beat", artist: "Building the editor, planning the shoot",
    color: "#D77A54",
    palette: { bg: "#120C0B", ink: "#F6EADB", accent: "#FF5A2A", accent2: "#C7C9CF", paper: "#1E1513", glow: "#D7263D" },
    soundtrack: { src: "/audio/week-7.mp3", title: "Beautiful", composer: "Snoop Dogg ft. Pharrell", status: "real" },
    cover: { src: null, status: "generated" },
    assets: {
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
    soundtrack: { src: "/audio/week-8.mp3", title: "Rock the Casbah", composer: "The Clash", status: "real" },
    cover: { src: null, status: "generated" },
    assets: {},
  },
  {
    n: 9, week: "week-9", date: "Nov 4", era: "Systems and interaction",
    album: "Everybody's Watching", artist: "The Boogie Villa",
    color: "#CB4648",
    palette: { bg: "#0B0607", ink: "#FFF6EE", accent: "#FF2E63", accent2: "#F5C542", paper: "#1A0D10", glow: "#CB4648" },
    soundtrack: { src: "/audio/week-9.mp3", title: "Everybody Wants to Rule the World", composer: "Tears for Fears", status: "real" },
    cover: { src: null, status: "generated" },
    assets: {},
  },
  {
    n: 10, week: "week-10", date: "Nov 11", era: "Systems and interaction",
    album: "Touch the Sound", artist: "Musical gloves",
    color: "#8AC8BC",
    palette: { bg: "#05070A", ink: "#E6FFF9", accent: "#5CF2D6", accent2: "#A77BFF", paper: "#0C1216", glow: "#8AC8BC" },
    soundtrack: { src: "/audio/week-10.mp3", title: "8 (circle)", composer: "Bon Iver", status: "real" },
    cover: { src: null, status: "generated" },
    assets: {
      imogen: { src: "/media/week-10/imogen-heap-mimu.jpg", status: "real", alt: "Imogen Heap wearing the Mi.Mu gloves in her studio, from Dezeen's film about them" },
      mine: { src: "/media/week-10/my-gloves.jpg", status: "real", alt: "My version on the laptop: the camera tracks my right hand, and the note column on the right lights up B flat 4" },
    },
  },
  {
    n: 11, week: "week-11", date: "Nov 18", era: "Systems and interaction",
    album: "Insert Coin", artist: "An NFC alarm & Pitch Snake",
    color: "#E3C45C",
    palette: { bg: "#140B3A", ink: "#FFF7D6", accent: "#FFD400", accent2: "#E8283C", paper: "#1F1458", glow: "#2E5BFF" },
    soundtrack: { src: "/audio/week-11.mp3", title: "Too Cool to Be Careless", composer: "PAWSA", status: "real" },
    cover: { src: null, status: "generated" },
    assets: {},
  },
  {
    n: 12, week: "week-12", date: "Dec 2 – Dec 14", era: "Synthesis",
    album: "The Human Test", artist: "Final project, HumanTest",
    color: "#D6B6A5",
    palette: { bg: "#F4EEE4", ink: "#140F10", accent: "#6E1424", accent2: "#00E0FF", paper: "#FBF8F2", glow: "#D6B6A5" },
    soundtrack: { src: "/audio/week-12.mp3", title: "Human Behaviour", composer: "Björk", status: "real" },
    cover: { src: null, status: "generated" },
    assets: {},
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
