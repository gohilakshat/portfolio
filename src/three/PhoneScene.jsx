import { useEffect, useMemo, useRef } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { Environment, Lightformer, Float, Sparkles, RoundedBox } from '@react-three/drei';
import * as THREE from 'three';

const BLUE = '#3b82f6';
const PURPLE = '#a855f7';
const VIOLET = '#7c3aed';
const CYAN = '#22d3ee';
const DISPLAY = '"Space Grotesk", "Inter", sans-serif';
const MONO = '"JetBrains Mono", monospace';

// Flutter logo (24x24 viewBox).
const FLUTTER_PATH = 'M14.314 0L2.3 12 6 15.7 21.684.013h-7.357zm.014 11.072L7.857 17.53l6.47 6.47H21.7l-6.46-6.468 6.46-6.46h-7.37z';

/* ---------- canvas drawing helpers ---------- */

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function grad(ctx, x0, y0, x1, y1, stops) {
  const g = ctx.createLinearGradient(x0, y0, x1, y1);
  stops.forEach(([o, c]) => g.addColorStop(o, c));
  return g;
}

function flutterLogo(ctx, x, y, size, fill) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(size / 24, size / 24);
  ctx.fillStyle = fill;
  ctx.fill(new Path2D(FLUTTER_PATH));
  ctx.restore();
}

/** Frosted glass card background used by the floating chips. */
function glass(ctx, w, h, r = 28) {
  rr(ctx, 3, 3, w - 6, h - 6, r);
  ctx.fillStyle = 'rgba(14,12,30,0.82)';
  ctx.fill();
  ctx.lineWidth = 2;
  ctx.strokeStyle = grad(ctx, 0, 0, w, h, [[0, 'rgba(34,211,238,0.7)'], [1, 'rgba(168,85,247,0.7)']]);
  ctx.stroke();
}

/* ---------- screen + chip artwork ---------- */

function drawScreen(ctx, w, h) {
  ctx.clearRect(0, 0, w, h);
  ctx.save();
  rr(ctx, 0, 0, w, h, 54);
  ctx.clip();
  ctx.fillStyle = grad(ctx, 0, 0, w, h, [[0, '#0b0b18'], [1, '#150a2c']]);
  ctx.fillRect(0, 0, w, h);

  // soft glow blobs
  const b1 = ctx.createRadialGradient(w * 0.85, 120, 0, w * 0.85, 120, 260);
  b1.addColorStop(0, 'rgba(124,58,237,0.45)'); b1.addColorStop(1, 'rgba(124,58,237,0)');
  ctx.fillStyle = b1; ctx.fillRect(0, 0, w, h);
  const b2 = ctx.createRadialGradient(40, h - 120, 0, 40, h - 120, 280);
  b2.addColorStop(0, 'rgba(34,211,238,0.28)'); b2.addColorStop(1, 'rgba(34,211,238,0)');
  ctx.fillStyle = b2; ctx.fillRect(0, 0, w, h);

  // status bar
  ctx.fillStyle = '#e8e8f4'; ctx.font = `600 22px ${DISPLAY}`; ctx.textAlign = 'left';
  ctx.fillText('9:41', 44, 62);
  rr(ctx, w - 92, 44, 44, 20, 6); ctx.strokeStyle = 'rgba(232,232,244,0.8)'; ctx.lineWidth = 2; ctx.stroke();
  rr(ctx, w - 88, 48, 30, 12, 3); ctx.fillStyle = CYAN; ctx.fill();
  rr(ctx, w / 2 - 46, 30, 92, 28, 14); ctx.fillStyle = '#000'; ctx.fill();

  // header
  flutterLogo(ctx, 40, 108, 52, grad(ctx, 0, 100, 60, 170, [[0, CYAN], [1, BLUE]]));
  ctx.fillStyle = '#9a9aae'; ctx.font = `500 22px ${DISPLAY}`;
  ctx.fillText('Good evening', 108, 132);
  ctx.fillStyle = '#fff'; ctx.font = `700 36px ${DISPLAY}`;
  ctx.fillText('Dashboard', 108, 172);

  // hero card
  rr(ctx, 36, 214, w - 72, 230, 34);
  ctx.fillStyle = grad(ctx, 36, 214, w - 36, 444, [[0, VIOLET], [0.55, PURPLE], [1, CYAN]]);
  ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.8)'; ctx.font = `500 22px ${DISPLAY}`;
  ctx.fillText('Total downloads', 68, 262);
  ctx.fillStyle = '#fff'; ctx.font = `700 64px ${DISPLAY}`;
  ctx.fillText('128.4K', 68, 332);
  ctx.fillStyle = 'rgba(255,255,255,0.9)'; ctx.font = `600 22px ${DISPLAY}`;
  ctx.fillText('▲ 12.5% this week', 68, 380);
  ctx.beginPath();
  [[300, 410], [340, 380], [372, 396], [410, 340], [440, 356], [470, 306]].forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
  ctx.strokeStyle = '#fff'; ctx.lineWidth = 5; ctx.lineJoin = 'round'; ctx.lineCap = 'round'; ctx.stroke();

  // quick actions
  ctx.fillStyle = '#fff'; ctx.font = `700 26px ${DISPLAY}`;
  ctx.fillText('Quick actions', 40, 508);
  const tiles = [['Widgets', CYAN], ['Animations', PURPLE], ['REST API', BLUE], ['State', '#a78bfa']];
  tiles.forEach(([label, c], i) => {
    const x = 36 + (i % 2) * ((w - 72) / 2 + 6);
    const y = 534 + Math.floor(i / 2) * 146;
    const tw = (w - 72) / 2 - 6;
    rr(ctx, x, y, tw, 130, 28); ctx.fillStyle = 'rgba(255,255,255,0.06)'; ctx.fill();
    ctx.lineWidth = 1.5; ctx.strokeStyle = 'rgba(255,255,255,0.12)'; ctx.stroke();
    ctx.beginPath(); ctx.arc(x + 46, y + 48, 24, 0, Math.PI * 2);
    ctx.fillStyle = c; ctx.globalAlpha = 0.25; ctx.fill(); ctx.globalAlpha = 1;
    ctx.beginPath(); ctx.arc(x + 46, y + 48, 9, 0, Math.PI * 2); ctx.fillStyle = c; ctx.fill();
    ctx.fillStyle = '#e8e8f4'; ctx.font = `600 23px ${DISPLAY}`;
    ctx.fillText(label, x + 22, y + 108);
  });

  // performance bars
  ctx.fillStyle = '#fff'; ctx.font = `700 26px ${DISPLAY}`;
  ctx.fillText('Performance', 40, 862);
  const bars = [0.45, 0.7, 0.55, 0.9, 0.65, 0.8, 1];
  bars.forEach((v, i) => {
    const bw = 40; const gap = (w - 72 - bw * 7) / 6;
    const x = 36 + i * (bw + gap); const bh = 120 * v;
    rr(ctx, x, 1000 - bh, bw, bh, 12);
    ctx.fillStyle = i === 6 ? grad(ctx, 0, 880, 0, 1000, [[0, CYAN], [1, PURPLE]]) : 'rgba(255,255,255,0.14)';
    ctx.fill();
  });

  // bottom nav
  rr(ctx, 44, h - 96, w - 88, 64, 32); ctx.fillStyle = 'rgba(255,255,255,0.08)'; ctx.fill();
  [0, 1, 2, 3].forEach((i) => {
    const cx = 44 + (w - 88) * ((i + 0.5) / 4);
    ctx.beginPath(); ctx.arc(cx, h - 64, i === 0 ? 14 : 8, 0, Math.PI * 2);
    ctx.fillStyle = i === 0 ? grad(ctx, cx - 14, h - 78, cx + 14, h - 50, [[0, CYAN], [1, PURPLE]]) : 'rgba(255,255,255,0.35)';
    ctx.fill();
  });
  ctx.restore();
}

function drawWidgets(ctx, w, h) {
  ctx.clearRect(0, 0, w, h); glass(ctx, w, h);
  ctx.fillStyle = '#fff'; ctx.font = `700 26px ${DISPLAY}`; ctx.textAlign = 'left';
  ctx.fillText('Widgets', 32, 56);
  ctx.fillStyle = CYAN; ctx.beginPath(); ctx.arc(w - 44, 46, 6, 0, Math.PI * 2); ctx.fill();
  // toggle
  rr(ctx, 32, 82, 76, 40, 20); ctx.fillStyle = grad(ctx, 32, 0, 108, 0, [[0, CYAN], [1, BLUE]]); ctx.fill();
  ctx.beginPath(); ctx.arc(88, 102, 15, 0, Math.PI * 2); ctx.fillStyle = '#fff'; ctx.fill();
  ctx.fillStyle = '#9a9aae'; ctx.font = `500 20px ${DISPLAY}`; ctx.fillText('Dark mode', 124, 110);
  // slider
  rr(ctx, 32, 148, w - 64, 10, 5); ctx.fillStyle = 'rgba(255,255,255,0.15)'; ctx.fill();
  rr(ctx, 32, 148, (w - 64) * 0.62, 10, 5); ctx.fillStyle = grad(ctx, 32, 0, w, 0, [[0, PURPLE], [1, CYAN]]); ctx.fill();
  ctx.beginPath(); ctx.arc(32 + (w - 64) * 0.62, 153, 14, 0, Math.PI * 2); ctx.fillStyle = '#fff'; ctx.fill();
}

function drawCode(ctx, w, h) {
  ctx.clearRect(0, 0, w, h); glass(ctx, w, h);
  ['#ff5f57', '#febc2e', '#28c840'].forEach((c, i) => { ctx.beginPath(); ctx.arc(34 + i * 24, 34, 7, 0, Math.PI * 2); ctx.fillStyle = c; ctx.fill(); });
  ctx.fillStyle = '#9a9aae'; ctx.font = `500 18px ${MONO}`; ctx.textAlign = 'right';
  ctx.fillText('main.dart', w - 28, 40);
  ctx.textAlign = 'left'; ctx.font = `500 23px ${MONO}`;
  const lines = [
    [['class ', PURPLE], ['App ', CYAN], ['extends ', PURPLE]],
    [['  StatelessWidget {', '#e8e8f4']],
    [['  build', BLUE], ['(ctx) {', '#e8e8f4']],
    [['    return ', PURPLE], ['MaterialApp', CYAN], ['(', '#e8e8f4']],
    [['      home: ', '#e8e8f4'], ['Home', CYAN], ['(),', '#e8e8f4']],
    [['  );', '#e8e8f4']],
  ];
  lines.forEach((parts, i) => {
    let x = 28; const y = 86 + i * 32;
    parts.forEach(([t, c]) => { ctx.fillStyle = c; ctx.fillText(t, x, y); x += ctx.measureText(t).width; });
  });
}

function drawApi(ctx, w, h) {
  ctx.clearRect(0, 0, w, h); glass(ctx, w, h, h / 2 - 3);
  // cloud
  ctx.fillStyle = grad(ctx, 30, 20, 100, 90, [[0, CYAN], [1, PURPLE]]);
  ctx.beginPath(); ctx.arc(54, 66, 16, 0, Math.PI * 2); ctx.arc(76, 54, 20, 0, Math.PI * 2); ctx.arc(98, 66, 15, 0, Math.PI * 2); ctx.fill();
  rr(ctx, 46, 62, 62, 20, 10); ctx.fill();
  ctx.textAlign = 'left'; ctx.fillStyle = '#fff'; ctx.font = `600 24px ${MONO}`;
  ctx.fillText('GET /users', 130, 52);
  ctx.fillStyle = CYAN; ctx.font = `600 20px ${MONO}`;
  ctx.fillText('● 200 OK · 42ms', 130, 84);
}

function drawMini(ctx, w, h) {
  ctx.clearRect(0, 0, w, h);
  rr(ctx, 3, 3, w - 6, h - 6, 34); ctx.fillStyle = '#0a0a14'; ctx.fill();
  ctx.lineWidth = 3; ctx.strokeStyle = grad(ctx, 0, 0, w, h, [[0, 'rgba(168,85,247,0.9)'], [1, 'rgba(34,211,238,0.9)']]); ctx.stroke();
  rr(ctx, 16, 20, w - 32, 90, 20); ctx.fillStyle = grad(ctx, 16, 20, w, 110, [[0, VIOLET], [1, CYAN]]); ctx.fill();
  flutterLogo(ctx, 28, 36, 36, '#fff');
  for (let i = 0; i < 4; i++) {
    const y = 130 + i * 56;
    rr(ctx, 16, y, w - 32, 44, 14); ctx.fillStyle = 'rgba(255,255,255,0.07)'; ctx.fill();
    ctx.beginPath(); ctx.arc(40, y + 22, 11, 0, Math.PI * 2); ctx.fillStyle = [CYAN, PURPLE, BLUE, VIOLET][i]; ctx.fill();
    rr(ctx, 62, y + 14, w - 120, 8, 4); ctx.fillStyle = 'rgba(255,255,255,0.4)'; ctx.fill();
    rr(ctx, 62, y + 28, (w - 120) * 0.6, 6, 3); ctx.fillStyle = 'rgba(255,255,255,0.18)'; ctx.fill();
  }
}

function drawBadge(ctx, w, h) {
  ctx.clearRect(0, 0, w, h);
  ctx.beginPath(); ctx.arc(w / 2, h / 2, w / 2 - 4, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(14,12,30,0.85)'; ctx.fill();
  ctx.lineWidth = 3; ctx.strokeStyle = grad(ctx, 0, 0, w, h, [[0, CYAN], [1, PURPLE]]); ctx.stroke();
  ctx.fillStyle = grad(ctx, 0, 0, w, h, [[0, CYAN], [1, PURPLE]]);
  ctx.font = `700 ${w * 0.34}px ${MONO}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText('</>', w / 2, h / 2 + 2);
}

function drawLogo(ctx, w, h) {
  ctx.clearRect(0, 0, w, h);
  ctx.shadowColor = CYAN; ctx.shadowBlur = 40;
  flutterLogo(ctx, 40, 24, (w - 80) / 24 * 24 * 0.92, grad(ctx, 0, 0, w, h, [[0, CYAN], [0.55, BLUE], [1, PURPLE]]));
}

function drawGlow(ctx, w, h) {
  const g = ctx.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2);
  g.addColorStop(0, 'rgba(124,58,237,0.55)'); g.addColorStop(0.5, 'rgba(59,130,246,0.18)'); g.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.clearRect(0, 0, w, h); ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
}

/* ---------- 3D pieces ---------- */

/** Canvas-backed texture; redraws once web fonts are available. */
function useCanvasTexture(draw, w, h) {
  const tex = useMemo(() => {
    const c = document.createElement('canvas');
    c.width = w; c.height = h;
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = 8;
    t.userData.draw = () => { const ctx = c.getContext('2d'); ctx.textBaseline = 'alphabetic'; draw(ctx, w, h); t.needsUpdate = true; };
    t.userData.draw();
    return t;
  }, [draw, w, h]);
  useEffect(() => {
    let alive = true;
    const fonts = document.fonts;
    if (!fonts?.load) return undefined;
    Promise.all([fonts.load(`700 24px "Space Grotesk"`), fonts.load(`500 24px "JetBrains Mono"`)])
      .catch(() => {})
      .then(() => alive && tex.userData.draw());
    return () => { alive = false; };
  }, [tex]);
  useEffect(() => () => tex.dispose(), [tex]);
  return tex;
}

function Art({ draw, tw, th, size, opacity = 1, additive = false, ...props }) {
  const map = useCanvasTexture(draw, tw, th);
  return (
    <mesh {...props}>
      <planeGeometry args={size} />
      <meshBasicMaterial map={map} transparent opacity={opacity} toneMapped={false} depthWrite={false}
        blending={additive ? THREE.AdditiveBlending : THREE.NormalBlending} />
    </mesh>
  );
}

function Phone() {
  const screen = useCanvasTexture(drawScreen, 520, 1120);
  return (
    <group>
      <RoundedBox args={[1.5, 3.1, 0.13]} radius={0.17} smoothness={5}>
        <meshStandardMaterial color="#07070d" metalness={0.95} roughness={0.2} envMapIntensity={1.6} />
      </RoundedBox>
      {/* neon rim */}
      <RoundedBox args={[1.53, 3.13, 0.1]} radius={0.18} smoothness={5} position={[0, 0, -0.01]}>
        <meshBasicMaterial color={VIOLET} toneMapped={false} />
      </RoundedBox>
      <mesh position={[0, 0, 0.067]}>
        <planeGeometry args={[1.38, 2.98]} />
        <meshBasicMaterial map={screen} transparent toneMapped={false} />
      </mesh>
    </group>
  );
}

const CHIPS = [
  { key: 'code', draw: drawCode, tw: 440, th: 250, size: [1.55, 0.88], pos: [1.75, 0.95, 0.45], rotY: -0.22, speed: 1.6 },
  { key: 'widgets', draw: drawWidgets, tw: 380, th: 190, size: [1.4, 0.7], pos: [-1.75, 0.6, 0.5], rotY: 0.22, speed: 1.9 },
  { key: 'api', draw: drawApi, tw: 400, th: 112, size: [1.45, 0.41], pos: [1.6, -0.85, 0.6], rotY: -0.18, speed: 2.1 },
  { key: 'mini', draw: drawMini, tw: 210, th: 370, size: [0.72, 1.27], pos: [-1.55, -0.95, 0.35], rotY: 0.2, speed: 1.4 },
  { key: 'badge', draw: drawBadge, tw: 160, th: 160, size: [0.52, 0.52], pos: [-0.85, 1.85, 0.6], rotY: 0.1, speed: 2.4 },
];

function Rings() {
  const a = useRef();
  const b = useRef();
  useFrame(({ clock }, dt) => {
    a.current.rotation.z += dt * 0.35;
    b.current.rotation.z -= dt * 0.22;
    const s = 1 + Math.sin(clock.elapsedTime * 1.4) * 0.025;
    a.current.scale.set(s, s, s);
  });
  return (
    <group position={[0, -1.85, 0]} rotation={[Math.PI / 2, 0, 0]}>
      <mesh ref={a}>
        <torusGeometry args={[1.5, 0.012, 12, 120]} />
        <meshBasicMaterial color={CYAN} toneMapped={false} />
      </mesh>
      <mesh ref={b}>
        <torusGeometry args={[1.9, 0.008, 12, 120]} />
        <meshBasicMaterial color={PURPLE} toneMapped={false} />
      </mesh>
      <mesh position={[0, 0, 0.001]}>
        <circleGeometry args={[1.45, 64]} />
        <meshBasicMaterial color={VIOLET} transparent opacity={0.14} toneMapped={false} depthWrite={false} />
      </mesh>
    </group>
  );
}

/** Whole composition: scales to the canvas and eases toward the pointer. */
function Assembly() {
  const group = useRef();
  const { viewport } = useThree();
  const scale = THREE.MathUtils.clamp(Math.min(viewport.width / 4.9, viewport.height / 4.5), 0.5, 1.15);
  useFrame(({ pointer }, dt) => {
    group.current.rotation.y = THREE.MathUtils.damp(group.current.rotation.y, -0.2 + pointer.x * 0.45, 3, dt);
    group.current.rotation.x = THREE.MathUtils.damp(group.current.rotation.x, 0.04 - pointer.y * 0.22, 3, dt);
  });
  return (
    <group ref={group} scale={scale} position={[0, 0.1, 0]}>
      <Art draw={drawGlow} tw={256} th={256} size={[6, 6]} position={[0, 0, -1.4]} additive />
      <Art draw={drawLogo} tw={512} th={512} size={[3.4, 3.4]} position={[0.1, 0.15, -1.0]} opacity={0.3} />
      <Float speed={1.5} floatIntensity={0.55} rotationIntensity={0.08} floatingRange={[-0.08, 0.1]}>
        <Phone />
      </Float>
      <Rings />
      {CHIPS.map(({ key, draw, tw, th, size, pos, rotY, speed }) => (
        <Float key={key} speed={speed} floatIntensity={0.7} rotationIntensity={0.12}>
          <Art draw={draw} tw={tw} th={th} size={size} position={pos} rotation={[0, rotY, 0]} />
        </Float>
      ))}
    </group>
  );
}

function Rig() {
  const l1 = useRef();
  const l2 = useRef();
  useFrame(({ clock }) => {
    const t = clock.elapsedTime;
    l1.current.position.set(Math.sin(t * 0.6) * 4, 2, Math.cos(t * 0.6) * 4);
    l2.current.position.set(Math.cos(t * 0.5) * -4, 0.5, Math.sin(t * 0.5) * 4);
  });
  return (
    <>
      <ambientLight intensity={0.2} />
      <pointLight ref={l1} color={BLUE} intensity={45} distance={14} />
      <pointLight ref={l2} color={PURPLE} intensity={45} distance={14} />
    </>
  );
}

export default function PhoneScene({ active = true }) {
  return (
    <Canvas
      frameloop={active ? 'always' : 'never'}
      dpr={[1, 1.75]}
      camera={{ position: [0, 0, 7], fov: 40 }}
      gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
      onCreated={({ gl }) => { gl.toneMapping = THREE.ACESFilmicToneMapping; }}
    >
      <Rig />
      <Environment resolution={128}>
        <Lightformer form="rect" intensity={4} color={BLUE} position={[-4, 2, 2]} scale={[6, 3, 1]} />
        <Lightformer form="rect" intensity={4} color={PURPLE} position={[4, 1, -2]} scale={[6, 3, 1]} />
        <Lightformer form="ring" intensity={3} color={CYAN} position={[0, 4, 0]} scale={4} />
      </Environment>
      <Assembly />
      <Sparkles count={55} scale={[8, 6, 5]} size={3} speed={0.35} color="#8b5cf6" />
      <Sparkles count={35} scale={[7, 5, 4]} size={2.5} speed={0.5} color={CYAN} />
    </Canvas>
  );
}
