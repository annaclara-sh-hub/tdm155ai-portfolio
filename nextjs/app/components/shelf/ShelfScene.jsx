"use client";

// The shelf: twelve jewel cases standing on a wooden shelf, spines out. Everything is built in code (no model or
// texture files): the cases are clear plastic shells with a paper spine, a paper cover, a tray and a disc inside;
// the wood and the wall are painted on canvases. The opening sequence is a GSAP timeline on the case and camera.

import { memo, useEffect, useMemo, useRef, useState } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Environment, Lightformer, RoundedBox, Sparkles } from "@react-three/drei";
import * as THREE from "three";
import gsap from "gsap";
import { cds } from "../../../archive/cds.mjs";
import { paintCover, paintSpine } from "../covers/paint.js";
import { OPEN_COVER_FRACTION, settled } from "../shell/stage.js";

// jewel case, in scene units (1 unit ≈ 11 cm)
const T = 0.1;      // thickness (spine width)
const H = 1.25;     // height
const D = 1.42;     // depth (cover width + hinge)
const COVER = 1.2;  // the square paper insert
const GAP = 0.138;
const FOV = 30;
const slotX = (i) => (i - (cds.length - 1) / 2) * GAP;
// the pulled-out case (hovered, or chosen with the arrows): well clear of the row, lifted, and turned to show its cover
const PULL_Z = 0.6;
const PULL_Y = 0.07;
const PULL_TURN = -0.26;
const PART = 0.09;
const LOOK_Y = 0.56; // a little below the middle of the shelf, which leaves a strip at the bottom for the label card // the cases to its right shuffle along to make room for the turn
const jitter = cds.map((_, i) => {
  const s = Math.sin(i * 12.9898) * 43758.5453;
  const f = s - Math.floor(s);
  return { ry: (f - 0.5) * 0.05, rz: (((f * 7) % 1) - 0.5) * 0.012, z: ((f * 3) % 1) * 0.04 };
});

// The painted canvases are kept for the whole visit: coming back to the shelf remounts the scene, and repainting
// them (twelve 1024px covers, the wood, a per-pixel noise wall) used to land right on the return animation.
let woodCanvas = null, wallCanvas = null, casePaint = null, casePainted = null;

function woodTexture() {
  const c = woodCanvas || (woodCanvas = paintWood());
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.anisotropy = 8;
  return t;
}

function paintWood() {
  const c = document.createElement("canvas");
  c.width = 2048; c.height = 512;
  const x = c.getContext("2d");
  const g = x.createLinearGradient(0, 0, 0, 512);
  g.addColorStop(0, "#6b4126"); g.addColorStop(0.5, "#7a4b2c"); g.addColorStop(1, "#5c361f");
  x.fillStyle = g; x.fillRect(0, 0, 2048, 512);
  for (let i = 0; i < 260; i++) {
    const y0 = Math.random() * 512;
    x.strokeStyle = `rgba(${Math.random() < 0.5 ? "40,20,8" : "150,100,60"},${0.06 + Math.random() * 0.14})`;
    x.lineWidth = 0.6 + Math.random() * 2.2;
    x.beginPath();
    for (let px = 0; px <= 2048; px += 16) {
      const y = y0 + Math.sin(px / (180 + i % 7 * 40) + i) * 6 + Math.sin(px / 37 + i * 3) * 1.2;
      px ? x.lineTo(px, y) : x.moveTo(px, y);
    }
    x.stroke();
  }
  // a knot and some wear
  const k = x.createRadialGradient(1500, 300, 2, 1500, 300, 40);
  k.addColorStop(0, "rgba(30,14,6,0.7)"); k.addColorStop(1, "rgba(30,14,6,0)");
  x.fillStyle = k; x.beginPath(); x.ellipse(1500, 300, 70, 26, 0, 0, 7); x.fill();
  for (let i = 0; i < 40; i++) { x.fillStyle = `rgba(255,230,200,${Math.random() * 0.05})`; x.fillRect(Math.random() * 2048, Math.random() * 512, 40 + Math.random() * 200, 1); }
  return c;
}

function wallTexture() {
  const c = wallCanvas || (wallCanvas = paintWall());
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

function paintWall() {
  const c = document.createElement("canvas");
  c.width = 1024; c.height = 1024;
  const x = c.getContext("2d");
  x.fillStyle = "#3a2a20"; x.fillRect(0, 0, 1024, 1024);
  const img = x.getImageData(0, 0, 1024, 1024);
  for (let i = 0; i < img.data.length; i += 4) { const v = (Math.random() - 0.5) * 18; img.data[i] += v; img.data[i + 1] += v; img.data[i + 2] += v; }
  x.putImageData(img, 0, 0);
  // faded posters' ghosts and pin holes: a used record-store wall
  x.fillStyle = "rgba(255,220,180,0.05)"; x.fillRect(120, 160, 260, 360); x.fillRect(640, 120, 300, 300);
  x.fillStyle = "rgba(0,0,0,0.5)"; [[130, 170], [370, 170], [650, 130], [930, 130]].forEach(([a, b]) => { x.beginPath(); x.arc(a, b, 3, 0, 7); x.fill(); });
  return c;
}

function paintCases() {
  if (!casePaint) {
    casePaint = Promise.all(cds.map(async (cd) => ({
      cover: await paintCover(cd, document.createElement("canvas"), 1024),
      spine: await paintSpine(cd, document.createElement("canvas"), 1250, 100),
    }))).then((out) => (casePainted = out));
  }
  return casePaint;
}

function caseTextures(painted) {
  return painted.map((p) => {
    const cover = new THREE.CanvasTexture(p.cover);
    const spine = new THREE.CanvasTexture(p.spine);
    [cover, spine].forEach((t) => { t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; });
    spine.center.set(0.5, 0.5);
    spine.rotation = -Math.PI / 2;
    return { cover, spine };
  });
}

// On a return visit the canvases are already painted, so the cases get their textures on the very first render
// (no swap from plain to textured materials, which would compile every shader twice).
function useCaseTextures(onReady) {
  const [tex, setTex] = useState(() => (casePainted ? caseTextures(casePainted) : null));
  useEffect(() => {
    if (tex) { onReady?.(); return; }
    let live = true;
    paintCases().then((painted) => { if (live) { setTex(caseTextures(painted)); onReady?.(); } });
    return () => { live = false; };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  return tex;
}

const JewelCase = memo(function JewelCase({ cd, index, textures, groupRef }) {
  const shell = useMemo(() => new THREE.MeshPhysicalMaterial({
    color: "#ffffff", roughness: 0.06, metalness: 0, transparent: true, opacity: 0.16,
    clearcoat: 1, clearcoatRoughness: 0.04, envMapIntensity: 2.2, depthWrite: false, side: THREE.DoubleSide,
  }), []);
  const edges = useMemo(() => new THREE.EdgesGeometry(new THREE.BoxGeometry(T, H, D)), []);
  return (
    <group
      ref={groupRef}
      position={[slotX(index), H / 2, jitter[index].z]}
      rotation={[0, jitter[index].ry, jitter[index].rz]}
    >
      {/* paper spine, behind the clear hinge */}
      <mesh position={[0, 0, D / 2 - 0.006]}>
        <planeGeometry args={[T * 0.86, H * 0.965]} />
        <meshStandardMaterial key={textures ? "t" : "c"} map={textures?.spine || null} color={textures ? "#ffffff" : cd.color} roughness={0.75} />
      </mesh>
      {/* front cover insert */}
      <mesh position={[T / 2 - 0.007, 0, 0.04]} rotation={[0, Math.PI / 2, 0]}>
        <planeGeometry args={[COVER, COVER]} />
        <meshStandardMaterial key={textures ? "t" : "c"} map={textures?.cover || null} color={textures ? "#ffffff" : cd.color} roughness={0.55} />
      </mesh>
      {/* the disc */}
      <mesh position={[-0.008, 0, 0.04]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.58, 0.58, 0.003, 64]} />
        <meshPhysicalMaterial color="#d9dde3" metalness={1} roughness={0.18} iridescence={1} iridescenceIOR={1.6} />
      </mesh>
      {/* black tray */}
      <mesh position={[-T / 2 + 0.018, 0, 0.02]}>
        <boxGeometry args={[0.012, H * 0.97, D * 0.94]} />
        <meshStandardMaterial color="#111" roughness={0.4} />
      </mesh>
      {/* clear shell, edges a little whiter like real polystyrene */}
      <RoundedBox args={[T, H, D]} radius={0.008} smoothness={2} material={shell} castShadow />
      <lineSegments geometry={edges}>
        <lineBasicMaterial color="#ffffff" transparent opacity={0.28} />
      </lineSegments>
      {/* hinge bar along the spine */}
      <mesh position={[0, 0, D / 2 - 0.02]}>
        <boxGeometry args={[T * 1.01, H * 1.002, 0.014]} />
        <meshPhysicalMaterial color="#ffffff" transparent opacity={0.1} roughness={0.1} clearcoat={1} />
      </mesh>
    </group>
  );
});

function Room({ wood, wall }) {
  const plankTop = useMemo(() => { const t = wood.clone(); t.needsUpdate = true; t.repeat.set(1, 1); return t; }, [wood]);
  return (
    <group>
      <mesh position={[0, 0.9, -1.15]} receiveShadow>
        <planeGeometry args={[12, 6]} />
        <meshStandardMaterial map={wall} roughness={0.95} />
      </mesh>
      {/* shelf board */}
      <mesh position={[0, -0.035, 0]} receiveShadow castShadow>
        <boxGeometry args={[2.4, 0.07, 1.9]} />
        <meshStandardMaterial map={plankTop} roughness={0.55} />
      </mesh>
      {/* front edge, slightly rounded and worn */}
      <mesh position={[0, -0.035, 0.955]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.036, 0.036, 2.4, 16]} />
        <meshStandardMaterial map={wood} roughness={0.5} />
      </mesh>
      {/* uprights */}
      {[-1.2, 1.2].map((x) => (
        <mesh key={x} position={[x, 0.65, -0.05]} castShadow receiveShadow>
          <boxGeometry args={[0.07, 1.5, 1.95]} />
          <meshStandardMaterial map={wood} roughness={0.6} color="#d8c0a8" />
        </mesh>
      ))}
      {/* the shelf above */}
      <mesh position={[0, 1.42, 0]} castShadow receiveShadow>
        <boxGeometry args={[2.4, 0.07, 1.9]} />
        <meshStandardMaterial map={plankTop} roughness={0.6} color="#c9a88a" />
      </mesh>
      {/* back panel */}
      <mesh position={[0, 0.7, -0.98]} receiveShadow>
        <boxGeometry args={[2.4, 1.48, 0.03]} />
        <meshStandardMaterial map={wood} color="#9b7a5e" roughness={0.8} />
      </mesh>
      {/* a little bookend */}
      <mesh position={[slotX(cds.length - 1) + 0.16, 0.22, 0.1]} castShadow>
        <boxGeometry args={[0.03, 0.44, 0.5]} />
        <meshStandardMaterial color="#1c1c1c" metalness={0.6} roughness={0.35} />
      </mesh>
      <mesh position={[slotX(0) - 0.16, 0.22, 0.1]} castShadow>
        <boxGeometry args={[0.03, 0.44, 0.5]} />
        <meshStandardMaterial color="#1c1c1c" metalness={0.6} roughness={0.35} />
      </mesh>
    </group>
  );
}


// Where an opened case stands so its cover fills OPEN_COVER_FRACTION of the screen: brought forward from the shelf
// rather than the camera rushing in, so the case never overshoots that size on the way.
function openPose(baseZ, aspect) {
  // the cover is a square COVER wide: make it OPEN_COVER_FRACTION of the screen's height, or of its width if that's shorter
  const visH = COVER / (OPEN_COVER_FRACTION * Math.min(1, aspect));
  const dist = visH / 2 / Math.tan(THREE.MathUtils.degToRad(FOV / 2));
  const caseZ = Math.max(0.95, baseZ - T / 2 - dist);
  return { caseZ, camZ: caseZ + T / 2 + dist };
}

function Director({ selected, hovered, opening, returning, reduced, refs, onOpened, onReturned, sweep, ready }) {
  const { camera, size } = useThree();
  const mode = useRef(returning != null ? "returning" : "browse");
  const base = useRef(new THREE.Vector3(0, 0.7, 4.2));
  const lookY = useRef(LOOK_Y);
  const aspect = size.width / size.height;
  const aspectRef = useRef(aspect);
  aspectRef.current = aspect;

  // portrait screens: back the camera off a little so a few spines are visible either side
  useEffect(() => {
    base.current.set(0, 0.7, aspect < 1.2 ? 4.6 : 4.35);
  }, [aspect]);

  // the open sequence
  useEffect(() => {
    if (opening == null) return;
    const g = refs.current[opening];
    if (!g) return;
    mode.current = "opening";
    if (reduced) { onOpened(opening); return; }
    const caseY = 0.7;
    const { caseZ, camZ } = openPose(base.current.z, aspectRef.current);
    // under a second: out of the row, to the middle, turned to face you. The page then takes the cover from here.
    const tl = gsap.timeline({ onComplete: () => onOpened(opening) });
    tl.to(g.position, { z: 0.95, duration: 0.25, ease: "power2.out" })
      .to(g.rotation, { z: 0, x: 0, duration: 0.25, ease: "power2.out" }, 0)
      .to(g.position, { x: 0, y: caseY, z: caseZ, duration: 0.55, ease: "power3.inOut" }, 0.15)
      .to(camera.position, { x: 0, y: caseY, z: camZ, duration: 0.6, ease: "power3.inOut" }, 0.15)
      .to(lookY, { current: caseY, duration: 0.6, ease: "power3.inOut" }, 0.15)
      .to(g.rotation, { y: -Math.PI / 2, duration: 0.6, ease: "power2.inOut" }, 0.25)
      .fromTo(sweep.current.position, { x: -2.2 }, { x: 2.2, duration: 0.8, ease: "sine.inOut" }, 0.2)
      .fromTo(sweep.current, { intensity: 0 }, { intensity: 6, duration: 0.3, yoyo: true, repeat: 1 }, 0.3);
    if (process.env.NODE_ENV !== "production") window.__cdTimeline = tl; // lets a test step through the sequence
    return () => tl.kill();
  }, [opening]); // eslint-disable-line react-hooks/exhaustive-deps

  // the close sequence (arriving back from a week): start opened, end in the slot. The opened pose is taken at once,
  // under the waiting flyer; the move back only starts once the scene is warm (textures uploaded, shaders compiled,
  // frames coming steadily), because its first frames are the heaviest the shelf ever draws.
  useEffect(() => {
    if (returning == null || reduced) return;
    const g = refs.current[returning];
    if (!g) return;
    const { caseZ, camZ } = openPose(base.current.z, aspect);
    g.position.set(0, 0.7, caseZ);
    g.rotation.set(0, -Math.PI / 2, 0);
    camera.position.set(0, 0.7, camZ);
    lookY.current = 0.7;
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (returning == null || !ready) return;
    const i = returning;
    const g = refs.current[i];
    if (!g) return;
    const caseY = 0.7;
    if (reduced) { mode.current = "browse"; onReturned(); return; }
    const { caseZ, camZ } = openPose(base.current.z, aspect);
    g.position.set(0, caseY, caseZ);
    g.rotation.set(0, -Math.PI / 2, 0);
    camera.position.set(0, caseY, camZ);
    lookY.current = caseY;
    onReturned();
    const tl = gsap.timeline({ delay: 0.1, onComplete: () => { mode.current = "browse"; } });
    tl.to(camera.position, { z: base.current.z, y: base.current.y, x: Math.abs(slotX(i)) > 0 && aspect < 1.2 ? slotX(i) : 0, duration: 0.8, ease: "power2.out" })
      .to(lookY, { current: LOOK_Y, duration: 0.8, ease: "power2.out" }, 0)
      .to(g.rotation, { y: PULL_TURN, duration: 0.6, ease: "power2.inOut" }, 0.1)
      .to(g.position, { x: slotX(i), y: H / 2 + PULL_Y, z: PULL_Z, duration: 0.7, ease: "power3.inOut" }, 0.3);
    if (process.env.NODE_ENV !== "production") window.__cdTimeline = tl;
    return () => tl.kill();
  }, [returning, ready]); // eslint-disable-line react-hooks/exhaustive-deps

  useFrame((state, dt) => {
    const k = 1 - Math.pow(0.00004, dt); // settles in about a third of a second
    if (mode.current === "browse") {
      refs.current.forEach((g, i) => {
        if (!g) return;
        const sel = i === selected;
        const tz = sel ? PULL_Z : jitter[i].z;
        const ty = H / 2 + (sel ? PULL_Y + Math.sin(state.clock.elapsedTime * 1.6) * 0.01 : 0);
        const tx = slotX(i) + (selected != null && i > selected ? PART : 0);
        g.position.x += (tx - g.position.x) * k;
        g.position.y += (ty - g.position.y) * k;
        g.position.z += (tz - g.position.z) * k;
        g.rotation.y += ((sel ? PULL_TURN : jitter[i].ry) - g.rotation.y) * k;
        g.rotation.z += ((sel ? 0 : jitter[i].rz) - g.rotation.z) * k;
      });
      // follow the selection on narrow screens
      const visibleW = 2 * (base.current.z - 0.2) * Math.tan(THREE.MathUtils.degToRad(FOV / 2)) * aspect;
      const follow = visibleW < 1.9 ? slotX(selected ?? 0) * Math.min(1, (1.9 - visibleW) / 1.2 + 0.4) : 0;
      camera.position.x += (follow - camera.position.x) * k * 0.6;
      camera.position.y += (base.current.y - camera.position.y) * k;
      camera.position.z += (base.current.z - camera.position.z) * k;
      lookY.current += (LOOK_Y - lookY.current) * k;
    }
    camera.lookAt(mode.current === "browse" ? camera.position.x * 0.85 : camera.position.x, lookY.current, 0);
  });
  return null;
}

// Readiness for the return animation: the case textures are in, every material's shader has been compiled off the
// main thread where the browser allows it (compileAsync), and a few frames in a row have come in on time.
// When returning, the canvas doesn't draw at all until that compile is done (frameloop "never"), so the first frame
// doesn't stall on shader linking.
function Warmup({ textures, onCompiled, onWarm }) {
  const { gl, scene, camera } = useThree();
  useEffect(() => {
    if (!textures) return;
    let live = true;
    (async () => {
      try { await gl.compileAsync(scene, camera); } catch { /* compile on first draw instead */ }
      if (!live) return;
      onCompiled();
      await settled({ calm: 4, max: 1500 });
      if (live) onWarm();
    })();
    return () => { live = false; };
  }, [textures]); // eslint-disable-line react-hooks/exhaustive-deps
  return null;
}

// Which case is under the pointer. Worked out from where the pointer meets the plane of the spines, not by hitting
// the 3D cases: a pulled-out case is turned and sticks out over its neighbours, and would keep the pointer after it
// had visibly moved on.
function Picker({ pickRef, selectedRef }) {
  const { camera, gl } = useThree();
  useEffect(() => {
    const ray = new THREE.Raycaster();
    const plane = new THREE.Plane(new THREE.Vector3(0, 0, 1), -(D / 2 + 0.04));
    const hit = new THREE.Vector3();
    pickRef.current = (clientX, clientY) => {
      const r = gl.domElement.getBoundingClientRect();
      ray.setFromCamera({ x: ((clientX - r.left) / r.width) * 2 - 1, y: -((clientY - r.top) / r.height) * 2 + 1 }, camera);
      if (!ray.ray.intersectPlane(plane, hit) || hit.y < -0.02 || hit.y > H + 0.15) return null;
      const sel = selectedRef.current;
      let best = null, bestD = GAP * 0.75;
      cds.forEach((_, i) => {
        const d = Math.abs(hit.x - (slotX(i) + (sel != null && i > sel ? PART : 0)));
        if (d < bestD) { best = i; bestD = d; }
      });
      return best;
    };
    return () => { pickRef.current = null; };
  }, [camera, gl, pickRef, selectedRef]);
  return null;
}

export default function ShelfScene({ selected, hovered, opening, returning, reduced, pickRef, onOpened, onReturned, onReady }) {
  const selectedRef = useRef(selected);
  selectedRef.current = selected;
  const [ready, setReady] = useState(false);
  const [frameloop, setFrameloop] = useState(returning != null && !reduced ? "never" : "always");
  const textures = useCaseTextures(() => onReady?.());
  const refs = useRef([]);
  const setRef = useMemo(() => cds.map((_, i) => (el) => { refs.current[i] = el; }), []);
  const sweep = useRef();
  const [wood, wall] = useMemo(() => [woodTexture(), wallTexture()], []);

  return (
    <Canvas
      shadows
      frameloop={frameloop}
      dpr={[1, 1.75]}
      camera={{ position: [0, 0.7, 4.35], fov: FOV, near: 0.05, far: 30 }}
      gl={{ antialias: true, powerPreference: "high-performance" }}
      aria-hidden="true"
    >
      <color attach="background" args={["#130d0a"]} />
      <fog attach="fog" args={["#130d0a", 5, 11]} />
      <ambientLight intensity={0.22} color="#ffe2c4" />
      <spotLight position={[-1.4, 2.6, 2.8]} angle={0.55} penumbra={0.85} intensity={38} color="#ffd9ac" castShadow shadow-mapSize={[2048, 2048]} shadow-bias={-0.0004} />
      <spotLight position={[1.8, 1.8, 1.6]} angle={0.6} penumbra={1} intensity={9} color="#b9c8ff" />
      <pointLight position={[0, 1.25, 0.9]} intensity={1.6} distance={3} color="#ffcf9a" />
      <pointLight ref={sweep} position={[-2.2, 1.0, 2.3]} intensity={0} distance={4} color="#ffffff" />
      <Environment resolution={256} frames={1}>
        <Lightformer form="rect" intensity={3} color="#fff4e6" position={[0, 3, 3]} scale={[6, 1.2, 1]} />
        <Lightformer form="rect" intensity={1.5} color="#ffd2a6" position={[-4, 1, 1]} rotation-y={Math.PI / 2} scale={[3, 2, 1]} />
        <Lightformer form="rect" intensity={1.2} color="#a9b8ff" position={[4, 1, 1]} rotation-y={-Math.PI / 2} scale={[3, 2, 1]} />
        <Lightformer form="rect" intensity={0.8} color="#ffffff" position={[2.5, 2.2, 3]} scale={[1, 0.6, 1]} />
      </Environment>
      <Room wood={wood} wall={wall} />
      {cds.map((cd, i) => (
        <JewelCase
          key={cd.n}
          cd={cd}
          index={i}
          textures={textures?.[i]}
          groupRef={setRef[i]}
        />
      ))}
      {!reduced && <Sparkles count={60} scale={[3, 1.6, 2]} position={[0, 0.8, 0.6]} size={1.4} speed={0.15} opacity={0.35} color="#ffdcb0" />}
      <Warmup textures={textures} onCompiled={() => setFrameloop("always")} onWarm={() => setReady(true)} />
      <Picker pickRef={pickRef} selectedRef={selectedRef} />
      <Director selected={selected} hovered={hovered} opening={opening} returning={returning} reduced={reduced} refs={refs} onOpened={onOpened} onReturned={onReturned} sweep={sweep} ready={ready} />
    </Canvas>
  );
}
