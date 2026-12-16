"use client";

import CoverArt, { SpineArt } from "./CoverArt.jsx";

// A jewel case built from CSS 3D faces, with the same proportions as the one on the 3D shelf: the cover is `size`
// pixels square and sits a little towards the spine, inside a clear shell. Facing you (no pose), it lines up exactly
// with the shelf's case when that case has turned to face the camera, so the page transition can take over from it.
//
// Proportions, in the shelf's units: case 1.42 wide × 1.25 tall, cover 1.2 square, 0.07 in from the spine side.
// The case here is a little thicker than the shelf's (0.16 rather than 0.1) so it still reads as 3D when tiny.
export const CASE = { w: 1.42 / 1.2, h: 1.25 / 1.2, coverLeft: 0.07 / 1.2, coverTop: 0.025 / 1.2 };

export default function Case3D({ cd, size, className = "", boxRef, style }) {
  return (
    <span className={`case3d ${className}`} style={{ "--s": `${size}px`, ...style }} aria-hidden="true">
      <span className="case3d-box" ref={boxRef}>
        <span className="case3d-face case3d-front">
          <CoverArt cd={cd} size={512} alt="" className="case3d-cover" eager />
          <span className="case3d-gloss" />
        </span>
        <span className="case3d-face case3d-back" style={{ background: cd.color }} />
        <span className="case3d-face case3d-spine"><SpineArt cd={cd} className="case3d-spine-art" eager /></span>
        <span className="case3d-face case3d-edge-r" />
        <span className="case3d-face case3d-top" />
        <span className="case3d-face case3d-bottom" />
      </span>
    </span>
  );
}
