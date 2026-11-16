import { Component, Suspense, useEffect, useMemo, useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Environment, Lightformer, Float, Sparkles, useAnimations, useGLTF, ContactShadows } from '@react-three/drei';
import * as THREE from 'three';

const MODEL_URL = '/models/robot.glb';

/** Black glossy body with neon-emissive accents, applied on top of the stock GLB materials. */
function restyle(scene) {
  const body = new THREE.MeshStandardMaterial({ color: '#0a0a10', metalness: 0.95, roughness: 0.22, envMapIntensity: 1.4 });
  const accent = new THREE.MeshStandardMaterial({ color: '#10081f', metalness: 0.6, roughness: 0.3, emissive: new THREE.Color('#7c3aed'), emissiveIntensity: 2.2 });
  const dark = new THREE.MeshStandardMaterial({ color: '#000', metalness: 0.8, roughness: 0.15 });
  scene.traverse((o) => {
    if (!o.isMesh) return;
    const name = o.material?.name;
    o.material = name === 'Main' ? accent : name === 'Black' ? dark : body;
    o.castShadow = true;
  });
}

function Robot() {
  const group = useRef();
  const gltf = useGLTF(MODEL_URL);
  const scene = useMemo(() => gltf.scene.clone(true), [gltf.scene]);
  const { actions } = useAnimations(gltf.animations, group);

  useEffect(() => restyle(scene), [scene]);
  useEffect(() => {
    const idle = actions.Idle;
    idle?.reset().fadeIn(0.4).play();
    // Wave hello every few seconds, then return to idle.
    const wave = actions.Wave;
    let timer;
    if (wave && idle) {
      wave.setLoop(THREE.LoopOnce, 1);
      wave.clampWhenFinished = true;
      timer = setInterval(() => {
        wave.reset().fadeIn(0.25).play();
        idle.crossFadeTo(wave, 0.25, false);
        setTimeout(() => { wave.crossFadeTo(idle.reset().play(), 0.3, false); }, 2200);
      }, 8000);
    }
    return () => { clearInterval(timer); idle?.fadeOut(0.2); };
  }, [actions]);

  useFrame(({ pointer }, dt) => {
    if (!group.current) return;
    group.current.rotation.y = THREE.MathUtils.damp(group.current.rotation.y, pointer.x * 0.6 - 0.15, 3, dt);
    group.current.rotation.x = THREE.MathUtils.damp(group.current.rotation.x, -pointer.y * 0.12, 3, dt);
  });

  return (
    <group ref={group} dispose={null}>
      <primitive object={scene} scale={0.62} position={[0, -1.35, 0]} />
    </group>
  );
}

/** Procedural humanoid used if the GLB cannot be loaded. */
function FallbackRobot() {
  const group = useRef();
  useFrame(({ pointer }, dt) => {
    if (!group.current) return;
    group.current.rotation.y = THREE.MathUtils.damp(group.current.rotation.y, pointer.x * 0.6, 3, dt);
  });
  const body = { color: '#0a0a10', metalness: 0.95, roughness: 0.22 };
  const glow = { color: '#10081f', emissive: '#22d3ee', emissiveIntensity: 3 };
  return (
    <group ref={group} position={[0, -0.6, 0]}>
      <mesh position={[0, 1.55, 0]}><sphereGeometry args={[0.42, 32, 32]} /><meshStandardMaterial {...body} /></mesh>
      <mesh position={[0, 1.58, 0.33]}><boxGeometry args={[0.5, 0.12, 0.1]} /><meshStandardMaterial {...glow} /></mesh>
      <mesh position={[0, 0.7, 0]}><capsuleGeometry args={[0.45, 0.8, 8, 24]} /><meshStandardMaterial {...body} /></mesh>
      <mesh position={[0, 0.9, 0.42]}><circleGeometry args={[0.12, 24]} /><meshStandardMaterial {...glow} emissive="#a855f7" /></mesh>
      {[-1, 1].map((s) => (
        <group key={s}>
          <mesh position={[s * 0.75, 0.75, 0]} rotation={[0, 0, s * 0.15]}><capsuleGeometry args={[0.13, 0.9, 6, 16]} /><meshStandardMaterial {...body} /></mesh>
          <mesh position={[s * 0.25, -0.5, 0]}><capsuleGeometry args={[0.17, 0.9, 6, 16]} /><meshStandardMaterial {...body} /></mesh>
        </group>
      ))}
    </group>
  );
}

class ModelBoundary extends Component {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  componentDidCatch(err) { console.warn('3D model failed to load, using fallback robot:', err); }
  render() { return this.state.failed ? <FallbackRobot /> : this.props.children; }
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
      <ambientLight intensity={0.25} />
      <pointLight ref={l1} color="#3b82f6" intensity={60} distance={14} />
      <pointLight ref={l2} color="#a855f7" intensity={60} distance={14} />
      <directionalLight position={[2, 4, 3]} intensity={1.1} color="#9fb4ff" />
      <spotLight position={[0, 5, -3]} intensity={80} color="#22d3ee" angle={0.6} penumbra={1} />
    </>
  );
}

export default function RobotScene() {
  return (
    <Canvas
      dpr={[1, 1.75]}
      camera={{ position: [0, 0.4, 5.2], fov: 38 }}
      gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
      onCreated={({ gl }) => { gl.toneMapping = THREE.ACESFilmicToneMapping; }}
    >
      <Rig />
      <Suspense fallback={null}>
        <Environment resolution={256}>
          <Lightformer form="rect" intensity={4} color="#3b82f6" position={[-4, 2, 2]} scale={[6, 3, 1]} />
          <Lightformer form="rect" intensity={4} color="#a855f7" position={[4, 1, -2]} scale={[6, 3, 1]} />
          <Lightformer form="ring" intensity={3} color="#22d3ee" position={[0, 4, 0]} scale={4} />
        </Environment>
        <Float speed={1.6} rotationIntensity={0.15} floatIntensity={0.8} floatingRange={[-0.1, 0.15]}>
          <ModelBoundary><Robot /></ModelBoundary>
        </Float>
        <ContactShadows position={[0, -1.45, 0]} opacity={0.6} scale={8} blur={2.6} far={3} color="#6d28d9" />
      </Suspense>
      <Sparkles count={70} scale={[7, 5, 5]} size={3} speed={0.35} color="#8b5cf6" />
      <Sparkles count={45} scale={[6, 4, 4]} size={2.5} speed={0.5} color="#22d3ee" />
    </Canvas>
  );
}

useGLTF.preload(MODEL_URL);
