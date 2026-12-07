// Fonts for the archive, self-hosted by next/font (no request goes to Google from the browser).
// Each one is exposed as a CSS variable (--f-*) that the stylesheets and the cover painters read.
import { Anton, Caveat, Fraunces, IBM_Plex_Mono, Instrument_Serif, Monoton, Press_Start_2P, Space_Grotesk, Special_Elite } from "next/font/google";

const serif = Fraunces({ subsets: ["latin"], style: ["normal", "italic"], variable: "--f-serif", display: "swap" });
const instrument = Instrument_Serif({ subsets: ["latin"], weight: "400", style: ["normal", "italic"], variable: "--f-instrument", display: "swap" });
const mono = IBM_Plex_Mono({ subsets: ["latin"], weight: ["400", "500", "600", "700"], variable: "--f-mono", display: "swap" });
const hand = Caveat({ subsets: ["latin"], variable: "--f-hand", display: "swap" });
const disco = Monoton({ subsets: ["latin"], weight: "400", variable: "--f-disco", display: "swap" });
const pixel = Press_Start_2P({ subsets: ["latin"], weight: "400", variable: "--f-pixel", display: "swap" });
const anton = Anton({ subsets: ["latin"], weight: "400", variable: "--f-anton", display: "swap" });
const grotesk = Space_Grotesk({ subsets: ["latin"], variable: "--f-grotesk", display: "swap" });
const typewriter = Special_Elite({ subsets: ["latin"], weight: "400", variable: "--f-typewriter", display: "swap" });

export const fontVariables = [serif, instrument, mono, hand, disco, pixel, anton, grotesk, typewriter].map((f) => f.variable).join(" ");
