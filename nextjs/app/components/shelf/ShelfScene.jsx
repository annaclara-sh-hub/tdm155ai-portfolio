"use client";

// The shelf: twelve jewel cases standing on a wooden shelf, spines out. Everything is built in code (no model or
// texture files): the cases are clear plastic shells with a paper spine, a paper cover, a tray and a disc inside;
// the wood and the wall are painted on canvases. The opening sequence is a GSAP timeline on the case and camera.

import { useEffect, useMemo, useRef, useState } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Environment, Lightformer, RoundedBox, Sparkles } from "@react-three/drei";
import * as THREE from "three";
import gsap from "gsap";
import { cds } from "../../../archive/cds.mjs";
import { paintCover, paintSpine } from "../covers/paint.js";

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

function woodTexture() {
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
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.anisotropy = 8;
  return t;
}

function wallTexture() {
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
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

function useCaseTextures(onReady) {
  const [tex, setTex] = useState(null);
  useEffect(() => {
    let live = true;
    (async () => {
      const out = await Promise.all(cds.map(async (cd) => {
        const cover = new THREE.CanvasTexture(await paintCover(cd, document.createElement("canvas"), 1024));
        const spine = new THREE.CanvasTexture(await paintSpine(cd, document.createElement("canvas"), 1250, 100));
        [cover, spine].forEach((t) => { t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; });
        spine.center.set(0.5, 0.5);
        spine.rotation = -Math.PI / 2;
        return { cover, spine };
      }));
      if (live) { setTex(out); onReady?.(); }
    })();
    return () => { live = false; };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  return tex;
}

function JewelCase({ cd, index, textures, groupRef, onOver, onOut, onClick }) {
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
      onPointerOver={(e) => { e.stopPropagation(); onOver(index); }}
      onPointerOut={(e) => { e.stopPropagation(); onOut(index); }}
      onClick={(e) => { e.stopPropagation(); if (e.delta > 12) return; /* a swipe, not a tap */ onClick(index); }}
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
      {/* not pickable: three.js tests lines with a 1-unit tolerance, so a pulled-out case would grab the pointer
          from across the shelf */}
      <lineSegments geometry={edges} raycast={() => null}>
        <lineBasicMaterial color="#ffffff" transparent opacity={0.28} />
      </lineSegments>
      {/* hinge bar along the spine */}
      <mesh position={[0, 0, D / 2 - 0.02]}>
        <boxGeometry args={[T * 1.01, H * 1.002, 0.014]} />
        <meshPhysicalMaterial color="#ffffff" transparent opacity={0.1} roughness={0.1} clearcoat={1} />
      </mesh>
    </group>
  );
}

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

function coverDistance(aspect) {
  const visH = Math.min(COVER, COVER / aspect) * 0.985;
  return visH / 2 / Math.tan(THREE.MathUtils.degToRad(FOV / 2));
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
    const zFront = 1.55;
    const tl = gsap.timeline({ onComplete: () => onOpened(opening) });
    tl.to(g.position, { z: 0.95, duration: 0.45, ease: "power2.out" })
      .to(g.rotation, { z: 0, duration: 0.45, ease: "power2.out" }, 0)
      .to(g.position, { x: 0, y: caseY, z: zFront, duration: 0.75, ease: "power3.inOut" }, 0.35)
      .to(camera.position, { x: 0, y: caseY, duration: 0.75, ease: "power3.inOut" }, 0.35)
      .to(lookY, { current: caseY, duration: 0.75, ease: "power3.inOut" }, 0.35)
      .to(g.rotation, { y: -Math.PI / 2, x: 0, duration: 1.0, ease: "power2.inOut" }, 0.95)
      .fromTo(sweep.current.position, { x: -2.2 }, { x: 2.2, duration: 1.2, ease: "sine.inOut" }, 0.95)
      .fromTo(sweep.current, { intensity: 0 }, { intensity: 6, duration: 0.4, yoyo: true, repeat: 1 }, 1.05)
      .to(camera.position, { z: () => zFront + T / 2 + coverDistance(aspectRef.current), duration: 0.85, ease: "power2.in" }, 1.75);
    if (process.env.NODE_ENV !== "production") window.__cdTimeline = tl; // lets a test step through the sequence
    return () => tl.kill();
  }, [opening]); // eslint-disable-line react-hooks/exhaustive-deps

  // the close sequence (arriving back from a week): start opened, end in the slot
  useEffect(() => {
    if (returning == null || !ready) return;
    const i = returning;
    const g = refs.current[i];
    if (!g) return;
    const caseY = 0.7, zFront = 1.55;
    if (reduced) { mode.current = "browse"; onReturned(); return; }
    g.position.set(0, caseY, zFront);
    g.rotation.set(0, -Math.PI / 2, 0);
    camera.position.set(0, caseY, zFront + T / 2 + coverDistance(aspect));
    lookY.current = caseY;
    onReturned();
    const tl = gsap.timeline({ delay: 0.15, onComplete: () => { mode.current = "browse"; } });
    tl.to(camera.position, { z: base.current.z, y: base.current.y, x: Math.abs(slotX(i)) > 0 && aspect < 1.2 ? slotX(i) : 0, duration: 1.0, ease: "power2.out" })
      .to(lookY, { current: LOOK_Y, duration: 1.0, ease: "power2.out" }, 0)
      .to(g.rotation, { y: jitter[i].ry, duration: 0.9, ease: "power2.inOut" }, 0.2)
      .to(g.position, { x: slotX(i), y: H / 2 + PULL_Y, z: 0.95, duration: 0.7, ease: "power3.inOut" }, 0.7)
      .to(g.position, { z: PULL_Z, duration: 0.45, ease: "power2.out" }, 1.35);
    if (process.env.NODE_ENV !== "production") window.__cdTimeline = tl;
    return () => tl.kill();
  }, [returning, ready]); // eslint-disable-line react-hooks/exhaustive-deps

  useFrame((state, dt) => {
    const k = 1 - Math.pow(0.0015, dt);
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

export default function ShelfScene({ selected, hovered, opening, returning, reduced, onHover, onSelect, onOpen, onOpened, onReturned, onReady }) {
  const [ready, setReady] = useState(false);
  const textures = useCaseTextures(() => { setReady(true); onReady?.(); });
  const refs = useRef([]);
  const sweep = useRef();
  const [wood, wall] = useMemo(() => [woodTexture(), wallTexture()], []);

  return (
    <Canvas
      shadows
      dpr={[1, 1.75]}
      camera={{ position: [0, 0.7, 4.35], fov: FOV, near: 0.05, far: 30 }}
      gl={{ antialias: true, powerPreference: "high-performance" }}
      onPointerMissed={() => onHover(null)}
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
          groupRef={(el) => (refs.current[i] = el)}
          onOver={(n) => { onHover(n); document.body.style.cursor = "pointer"; }}
          onOut={() => { onHover(null); document.body.style.cursor = ""; }}
          onClick={(n) => { onSelect(n); onOpen(n); }}
        />
      ))}
      {!reduced && <Sparkles count={60} scale={[3, 1.6, 2]} position={[0, 0.8, 0.6]} size={1.4} speed={0.15} opacity={0.35} color="#ffdcb0" />}
      <Director selected={selected} hovered={hovered} opening={opening} returning={returning} reduced={reduced} refs={refs} onOpened={onOpened} onReturned={onReturned} sweep={sweep} ready={ready} />
    </Canvas>
  );
}
