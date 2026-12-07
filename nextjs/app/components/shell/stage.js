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
