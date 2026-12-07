// THE FILE TO CHANGE. What each hand plays and what each hand shape does.
// Inspired by Imogen Heap's Mi.Mu gloves: one hand plays an instrument, the other shapes your voice,
// and hand postures work like switches. The machinery is in Gloves.jsx and gloves-audio.js.
//
// Hand shapes come from MediaPipe's gesture recognizer:
//   Open_Palm, Closed_Fist, Pointing_Up, Victory, Thumb_Up, Thumb_Down, ILoveYou
// Actions you can assign:
//   "synthOn"   start the lead synth (it follows your hand's height)
//   "synthOff"  stop the lead synth
//   "drone"     turn the drone (root + fifth) on or off
//   "voiceOpen" let your voice through
//   "voiceMute" mute your voice (Mi.Mu's "grab")
//   "loop"      first time: record your voice; second time: stop and loop it (max `loopSeconds`)
//   "clearLoop" stop and erase the loop
//   "allOff"    silence everything

export const gestures = {
  // The hand on the RIGHT of the mirrored picture (your right hand): the instrument.
  right: {
    Open_Palm: "synthOn",
    Closed_Fist: "synthOff",
    Victory: "drone",
    ILoveYou: "allOff",
  },
  // The hand on the LEFT of the mirrored picture (your left hand): your voice and the effects.
  left: {
    Open_Palm: "voiceOpen",
    Closed_Fist: "voiceMute",
    Victory: "loop",
    Thumb_Down: "clearLoop",
    ILoveYou: "allOff",
  },
};

// Right hand height picks a note from this scale (MIDI numbers: 48 = C3). Low hand = low note.
export const scale = {
  root: 48,
  steps: [0, 3, 5, 7, 10], // minor pentatonic; try [0, 2, 4, 7, 9] for major pentatonic
  octaves: 2,
};

// A thumb–index pinch on the right hand plucks a note at the current pitch.
export const pinchPlucks = true;

// Left hand tilt (like turning a dial) shifts your voice by these intervals, in semitones.
// Upright = the middle one (0). Tilt one way for lower, the other for higher.
export const voiceShifts = [-12, -7, -5, 0, 4, 7, 12];

// How far the continuous controls go.
export const ranges = {
  filter: [250, 6000], // right hand: closed hand = dark (Hz), open hand = bright
  reverb: [0, 0.85], // left hand height: low = dry, high = a big room
  echo: [0, 0.6], // left hand openness: curled = no echo, spread = lots
};

export const loopSeconds = 8;

export const synth = {
  oscillator: "sawtooth", // "sine", "triangle", "square", "sawtooth"
  glide: 0.08, // seconds between notes (portamento)
  volume: -10, // dB
};
