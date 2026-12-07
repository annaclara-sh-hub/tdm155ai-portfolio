"use client";

// The sound engine for the gloves (Tone.js 15). Live synthesis and a live microphone need very low latency, so
// everything plays in the page itself. Use headphones when the mic is on, or the
// speakers feed back into it.
//
//   mic → voice gain → pitch shift ─┬─→ mix → echo → reverb → out
//                                   └─→ loop recorder → loop player → mix
//   lead synth → filter ─→ mix;  pluck → filter;  drone → mix

export async function createGlovesAudio({ synth: synthOptions = {}, ranges, loopSeconds = 8 }) {
  const Tone = await import("tone");
  await Tone.start();

  const out = new Tone.Gain(0.9).toDestination();
  const reverb = new Tone.Freeverb({ roomSize: 0.86, dampening: 3000, wet: 0 }).connect(out);
  const echo = new Tone.FeedbackDelay({ delayTime: "8n", feedback: 0.45, wet: 0 }).connect(reverb);
  const mix = new Tone.Gain(1).connect(echo);

  // Instrument hand
  const filter = new Tone.Filter({ type: "lowpass", frequency: ranges.filter[1], Q: 4 }).connect(mix);
  const lead = new Tone.MonoSynth({
    oscillator: { type: synthOptions.oscillator || "sawtooth" },
    envelope: { attack: 0.04, decay: 0.2, sustain: 0.8, release: 0.6 },
    filterEnvelope: { attack: 0.01, decay: 0.1, sustain: 1, release: 0.5, baseFrequency: 20000, octaves: 0 },
    portamento: synthOptions.glide ?? 0.08,
    volume: synthOptions.volume ?? -10,
  }).connect(filter);
  const pluck = new Tone.PluckSynth({ resonance: 0.92, volume: -4 }).connect(filter);
  const drone = new Tone.PolySynth(Tone.Synth, { oscillator: { type: "triangle" }, envelope: { attack: 1.5, release: 2 }, volume: -18 }).connect(mix);

  // Voice hand
  let mic = null;
  const voiceGain = new Tone.Gain(1);
  const shift = new Tone.PitchShift({ pitch: 0, windowSize: 0.08 });
  voiceGain.connect(shift);
  shift.connect(mix);
  const meter = new Tone.Meter({ normalRange: true, smoothing: 0.8 });
  const recorder = new Tone.Recorder();
  shift.connect(recorder);
  let loopPlayer = null;
  let loopUrl = null;
  let loopTimer = null;

  const state = { leadOn: false, droneOn: false, voiceOpen: true, mic: false, loop: "empty", note: null, droneNotes: [] };
  const listeners = new Set();
  const changed = () => listeners.forEach((fn) => fn({ ...state }));

  async function stopRecording() {
    clearTimeout(loopTimer);
    if (state.loop !== "recording") return;
    state.loop = "saving"; changed();
    const blob = await recorder.stop();
    if (loopUrl) URL.revokeObjectURL(loopUrl);
    loopUrl = URL.createObjectURL(blob);
    loopPlayer?.dispose();
    loopPlayer = new Tone.Player({ loop: true, fadeIn: 0.02, fadeOut: 0.02 }).connect(mix);
    try { await loopPlayer.load(loopUrl); loopPlayer.start(); state.loop = "playing"; } catch { state.loop = "empty"; }
    changed();
  }

  const engine = {
    Tone,
    onChange(fn) { listeners.add(fn); fn({ ...state }); return () => listeners.delete(fn); },
    get state() { return { ...state }; },

    async enableMic() {
      if (mic) return;
      mic = new Tone.UserMedia();
      await mic.open(); // asks for microphone permission
      mic.connect(meter);
      mic.connect(voiceGain);
      state.mic = true; changed();
    },
    micLevel() { return mic ? meter.getValue() : 0; },

    // Continuous controls, each 0–1, smoothed by the caller.
    setPitch(midi) {
      if (midi === state.note) return;
      state.note = midi;
      if (state.leadOn) lead.setNote(Tone.Frequency(midi, "midi").toFrequency());
    },
    setBrightness(v) { filter.frequency.rampTo(ranges.filter[0] * Math.pow(ranges.filter[1] / ranges.filter[0], v), 0.05); },
    setReverb(v) { reverb.wet.rampTo(ranges.reverb[0] + v * (ranges.reverb[1] - ranges.reverb[0]), 0.1); },
    setEcho(v) { echo.wet.rampTo(ranges.echo[0] + v * (ranges.echo[1] - ranges.echo[0]), 0.1); },
    setVoiceShift(semitones) { shift.pitch = semitones; },
    pluck() { if (state.note != null) pluck.triggerAttack(Tone.Frequency(state.note, "midi").toFrequency()); },

    // Actions (named in mapping.js)
    synthOn() { if (state.leadOn || state.note == null) return; lead.triggerAttack(Tone.Frequency(state.note, "midi").toFrequency()); state.leadOn = true; changed(); },
    synthOff() { if (!state.leadOn) return; lead.triggerRelease(); state.leadOn = false; changed(); },
    drone(rootMidi) {
      if (state.droneOn) { drone.releaseAll(); state.droneOn = false; }
      else { state.droneNotes = [rootMidi - 12, rootMidi - 5].map((m) => Tone.Frequency(m, "midi").toFrequency()); drone.triggerAttack(state.droneNotes); state.droneOn = true; }
      changed();
    },
    voiceOpen() { voiceGain.gain.rampTo(1, 0.05); state.voiceOpen = true; changed(); },
    voiceMute() { voiceGain.gain.rampTo(0, 0.05); state.voiceOpen = false; changed(); },
    async loop() {
      if (state.loop === "recording") return stopRecording();
      if (state.loop === "saving") return;
      if (!mic) return; // nothing to record
      loopPlayer?.stop();
      recorder.start();
      state.loop = "recording"; changed();
      loopTimer = setTimeout(stopRecording, loopSeconds * 1000);
    },
    clearLoop() {
      clearTimeout(loopTimer);
      if (state.loop === "recording") recorder.stop().catch(() => {});
      loopPlayer?.stop(); loopPlayer?.dispose(); loopPlayer = null;
      state.loop = "empty"; changed();
    },
    allOff() {
      engine.synthOff();
      if (state.droneOn) engine.drone();
      engine.clearLoop();
      engine.voiceMute();
    },

    dispose() {
      clearTimeout(loopTimer);
      try { mic?.close(); } catch {}
      [lead, pluck, drone, filter, mix, echo, reverb, out, voiceGain, shift, meter, recorder, loopPlayer, mic].forEach((node) => { try { node?.dispose(); } catch {} });
      if (loopUrl) URL.revokeObjectURL(loopUrl);
    },
  };
  return engine;
}
