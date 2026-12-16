// Shared between the 3D shelf and the page transition: when a case opens, it ends facing the camera, centred, with
// its cover a square this fraction of the shorter screen side. The transition picks the case up from exactly there.
export const OPEN_COVER_FRACTION = 0.6;

// The pose of the small 3D case in a week's top bar (and so where the flying case ends up).
export const MINI_POSE = "rotateY(28deg) rotateX(-10deg)";

// The opened case's outline on screen, and the cover size that goes with it (see covers/Case3D.jsx for proportions).
export function openCaseRect() {
  const s = Math.min(window.innerWidth, window.innerHeight) * OPEN_COVER_FRACTION;
  const w = s * (1.42 / 1.2), h = s * (1.25 / 1.2);
  return { x: (window.innerWidth - w) / 2, y: (window.innerHeight - h) / 2, w, h, s };
}

// ---------- keeping the transitions smooth ----------
// A frame that takes 100 ms is invisible while nothing moves, and a visible jolt while something does. So heavy
// work (mounting a page, painting covers, compiling the shelf's shaders) is done while the flying case is held still,
// and the case only starts moving once the main thread is calm again.

let flying = 0;
let waiters = [];

// The page transition calls this when a flight starts and when it ends.
export function setFlying(on) {
  flying = Math.max(0, flying + (on ? 1 : -1));
  if (!flying) { const w = waiters; waiters = []; w.forEach((fn) => fn()); }
}

// Resolves straight away, or once the running flight has landed.
export function afterFlight() {
  return flying ? new Promise((resolve) => waiters.push(resolve)) : Promise.resolve();
}

// Resolves once `calm` frames in a row have each taken under ~25 ms (the page has mounted, painted and settled),
// or after `max` ms whatever happens, so a slow machine still gets its animation.
export function settled({ calm = 3, max = 900 } = {}) {
  return new Promise((resolve) => {
    const start = performance.now();
    let last = start, good = 0;
    const tick = (t) => {
      good = t - last < 25 ? good + 1 : 0;
      last = t;
      if (good >= calm || t - start > max) resolve();
      else requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  });
}

// Background jobs (painting covers and spines): one at a time, in idle time, never while a case is flying.
const jobs = [];
let draining = false;
const idle = (fn) => (typeof requestIdleCallback === "function" ? requestIdleCallback(fn, { timeout: 600 }) : setTimeout(fn, 16));
function drain() {
  if (draining) return;
  draining = true;
  const next = async () => {
    await afterFlight();
    const job = jobs.shift();
    if (!job) { draining = false; return; }
    idle(async () => {
      try { job.resolve(await job.fn()); } catch (e) { job.reject(e); }
      next();
    });
  };
  next();
}
export function whenIdle(fn) {
  return new Promise((resolve, reject) => { jobs.push({ fn, resolve, reject }); drain(); });
}
