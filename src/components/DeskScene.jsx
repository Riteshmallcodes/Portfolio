import { useMemo, useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { ContactShadows, Float, RoundedBox, Stars } from '@react-three/drei';
import * as THREE from 'three';

/*
 * A developer's desk built entirely from three.js geometry — no external
 * model files, so there is nothing to license and nothing to download.
 * Isometric-style camera, soft studio light, gentle idle motion and a
 * slight tilt that follows the pointer.
 */

const CODE_LINES = [
  { w: 0.62, c: '#2dd4bf' }, { w: 0.95, c: '#7dd3fc' }, { w: 0.78, c: '#e2e8f0' },
  { w: 0.5, c: '#fbbf24' }, { w: 0.88, c: '#7dd3fc' }, { w: 0.66, c: '#e2e8f0' },
  { w: 0.4, c: '#2dd4bf' },
];

function Box({ position, size, color, roughness = 0.65, metalness = 0.05, emissive, emissiveIntensity = 0, rotation }) {
  return (
    <mesh position={position} rotation={rotation} castShadow receiveShadow>
      <boxGeometry args={size} />
      <meshStandardMaterial color={color} roughness={roughness} metalness={metalness}
        emissive={emissive || '#000000'} emissiveIntensity={emissiveIntensity} />
    </mesh>
  );
}

function Monitor({ position, rotationY = 0, accent = '#2dd4bf' }) {
  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      <RoundedBox args={[1.9, 1.18, 0.08]} radius={0.035} castShadow>
        <meshStandardMaterial color="#111827" roughness={0.35} metalness={0.45} />
      </RoundedBox>
      {/* screen */}
      <mesh position={[0, 0, 0.045]}>
        <planeGeometry args={[1.74, 1.02]} />
        <meshStandardMaterial color="#0a1626" emissive="#0e2a3f" emissiveIntensity={0.85} roughness={0.25} />
      </mesh>
      {/* editor chrome */}
      <Box position={[0, 0.45, 0.052]} size={[1.74, 0.11, 0.006]} color="#132238" />
      {['#f87171', '#fbbf24', '#34d399'].map((c, i) => (
        <mesh key={c} position={[-0.78 + i * 0.13, 0.45, 0.058]}>
          <circleGeometry args={[0.032, 20]} />
          <meshStandardMaterial color={c} emissive={c} emissiveIntensity={0.55} />
        </mesh>
      ))}
      {/* code lines */}
      {CODE_LINES.map((line, i) => (
        <Box key={i} position={[-0.82 + (line.w * 1.35) / 2, 0.3 - i * 0.115, 0.054]}
          size={[line.w * 1.35, 0.045, 0.006]} color={line.c} emissive={line.c} emissiveIntensity={0.75} />
      ))}
      <Box position={[0.72, -0.38, 0.054]} size={[0.22, 0.05, 0.006]} color={accent} emissive={accent} emissiveIntensity={0.9} />
      {/* stand */}
      <Box position={[0, -0.72, -0.04]} size={[0.13, 0.3, 0.07]} color="#1f2937" metalness={0.5} roughness={0.35} />
      <RoundedBox args={[0.72, 0.05, 0.42]} radius={0.02} position={[0, -0.88, 0.02]} castShadow>
        <meshStandardMaterial color="#1f2937" roughness={0.4} metalness={0.45} />
      </RoundedBox>
    </group>
  );
}

function Keyboard({ position }) {
  const keys = useMemo(() => {
    const rows = [];
    for (let r = 0; r < 4; r += 1) {
      for (let c = 0; c < 13; c += 1) rows.push([r, c]);
    }
    return rows;
  }, []);
  return (
    <group position={position} rotation={[0.06, 0, 0]}>
      <RoundedBox args={[1.72, 0.07, 0.58]} radius={0.025} castShadow receiveShadow>
        <meshStandardMaterial color="#172033" roughness={0.45} metalness={0.3} />
      </RoundedBox>
      {keys.map(([r, c]) => (
        <Box key={`${r}-${c}`}
          position={[-0.78 + c * 0.13, 0.05, -0.19 + r * 0.125]}
          size={[0.105, 0.035, 0.095]}
          color={(r === 0 && c === 0) ? '#2dd4bf' : '#2b3a55'}
          emissive={(r === 0 && c === 0) ? '#2dd4bf' : '#000000'}
          emissiveIntensity={0.5} roughness={0.5} />
      ))}
      <Box position={[0, 0.05, 0.22]} size={[0.72, 0.035, 0.095]} color="#2b3a55" roughness={0.5} />
    </group>
  );
}

function Chair({ position }) {
  return (
    <group position={position} rotation={[0, Math.PI, 0]}>
      <RoundedBox args={[0.95, 0.14, 0.92]} radius={0.06} position={[0, 0.78, 0]} castShadow>
        <meshStandardMaterial color="#134e4a" roughness={0.8} />
      </RoundedBox>
      <RoundedBox args={[0.92, 1.25, 0.14]} radius={0.07} position={[0, 1.5, -0.46]} rotation={[-0.1, 0, 0]} castShadow>
        <meshStandardMaterial color="#0f766e" roughness={0.8} />
      </RoundedBox>
      <RoundedBox args={[0.5, 0.22, 0.12]} radius={0.05} position={[0, 2.22, -0.52]} castShadow>
        <meshStandardMaterial color="#115e59" roughness={0.8} />
      </RoundedBox>
      {[-0.55, 0.55].map((x) => (
        <group key={x}>
          <Box position={[x, 1.05, 0.05]} size={[0.09, 0.42, 0.09]} color="#1f2937" metalness={0.5} roughness={0.35} />
          <RoundedBox args={[0.13, 0.07, 0.62]} radius={0.03} position={[x, 1.28, 0.05]} castShadow>
            <meshStandardMaterial color="#1f2937" roughness={0.5} />
          </RoundedBox>
        </group>
      ))}
      <mesh position={[0, 0.4, 0]} castShadow>
        <cylinderGeometry args={[0.06, 0.06, 0.68, 16]} />
        <meshStandardMaterial color="#374151" metalness={0.7} roughness={0.3} />
      </mesh>
      {[0, 1, 2, 3, 4].map((i) => {
        const a = (i / 5) * Math.PI * 2;
        return (
          <group key={i} position={[Math.cos(a) * 0.42, 0.09, Math.sin(a) * 0.42]}>
            <mesh castShadow>
              <sphereGeometry args={[0.085, 16, 16]} />
              <meshStandardMaterial color="#111827" roughness={0.4} />
            </mesh>
          </group>
        );
      })}
    </group>
  );
}

function Lamp({ position }) {
  return (
    <group position={position}>
      <mesh position={[0, 0.04, 0]} castShadow>
        <cylinderGeometry args={[0.26, 0.3, 0.08, 24]} />
        <meshStandardMaterial color="#1f2937" metalness={0.55} roughness={0.35} />
      </mesh>
      <mesh position={[0.08, 0.62, 0]} rotation={[0, 0, -0.22]} castShadow>
        <cylinderGeometry args={[0.035, 0.035, 1.25, 12]} />
        <meshStandardMaterial color="#374151" metalness={0.65} roughness={0.3} />
      </mesh>
      <mesh position={[0.42, 1.28, 0]} rotation={[0, 0, 0.85]} castShadow>
        <cylinderGeometry args={[0.035, 0.035, 0.85, 12]} />
        <meshStandardMaterial color="#374151" metalness={0.65} roughness={0.3} />
      </mesh>
      <mesh position={[0.78, 1.52, 0]} rotation={[0, 0, 2.25]} castShadow>
        <coneGeometry args={[0.23, 0.36, 28, 1, true]} />
        <meshStandardMaterial color="#0f766e" roughness={0.45} metalness={0.25} side={THREE.DoubleSide} />
      </mesh>
      <mesh position={[0.9, 1.4, 0]}>
        <sphereGeometry args={[0.065, 18, 18]} />
        <meshStandardMaterial color="#fef3c7" emissive="#fbbf24" emissiveIntensity={2.4} />
      </mesh>
      <pointLight position={[0.95, 1.35, 0.15]} intensity={7} distance={5.5} color="#fcd34d" />
    </group>
  );
}

function Shelf({ position }) {
  const books = ['#0f766e', '#155e75', '#854d0e', '#334155', '#065f46', '#1e40af', '#713f12'];
  return (
    <group position={position}>
      {[0, 0.78, 1.56].map((y) => (
        <Box key={y} position={[0, y, 0]} size={[1.7, 0.07, 0.42]} color="#3b2f2f" roughness={0.7} />
      ))}
      {[-0.82, 0.82].map((x) => (
        <Box key={x} position={[x, 0.78, 0]} size={[0.07, 1.63, 0.42]} color="#332828" roughness={0.7} />
      ))}
      {books.map((c, i) => (
        <Box key={c} position={[-0.62 + i * 0.17, 0.32, 0]} size={[0.13, 0.56 + (i % 3) * 0.06, 0.3]} color={c} roughness={0.75} />
      ))}
      {books.slice(0, 5).map((c, i) => (
        <Box key={`b-${c}`} position={[-0.55 + i * 0.17, 1.1, 0]} size={[0.13, 0.52, 0.3]} color={c} roughness={0.75} />
      ))}
      {/* small plant on top shelf */}
      <mesh position={[0.55, 1.72, 0]} castShadow>
        <cylinderGeometry args={[0.15, 0.11, 0.24, 18]} />
        <meshStandardMaterial color="#92400e" roughness={0.8} />
      </mesh>
      {[0, 1, 2, 3, 4].map((i) => {
        const a = (i / 5) * Math.PI * 2;
        return (
          <mesh key={i} position={[0.55 + Math.cos(a) * 0.13, 2.02, Math.sin(a) * 0.13]}
            rotation={[Math.sin(a) * 0.55, 0, Math.cos(a) * 0.55]} castShadow>
            <coneGeometry args={[0.09, 0.42, 10]} />
            <meshStandardMaterial color="#16a34a" roughness={0.75} />
          </mesh>
        );
      })}
    </group>
  );
}

function FloatingPanel({ position, color, speed = 1.6 }) {
  return (
    <Float speed={speed} rotationIntensity={0.35} floatIntensity={0.55}>
      <group position={position}>
        <RoundedBox args={[0.72, 0.5, 0.05]} radius={0.05}>
          <meshStandardMaterial color="#0d1b2e" roughness={0.3} metalness={0.35}
            emissive={color} emissiveIntensity={0.16} transparent opacity={0.96} />
        </RoundedBox>
        {/* </> drawn with thin boxes */}
        <Box position={[-0.19, 0.075, 0.035]} size={[0.2, 0.045, 0.01]} color={color} emissive={color} emissiveIntensity={1.1} rotation={[0, 0, 0.62]} />
        <Box position={[-0.19, -0.075, 0.035]} size={[0.2, 0.045, 0.01]} color={color} emissive={color} emissiveIntensity={1.1} rotation={[0, 0, -0.62]} />
        <Box position={[0, 0, 0.035]} size={[0.26, 0.04, 0.01]} color="#e2e8f0" emissive="#e2e8f0" emissiveIntensity={0.8} rotation={[0, 0, 1.15]} />
        <Box position={[0.19, 0.075, 0.035]} size={[0.2, 0.045, 0.01]} color={color} emissive={color} emissiveIntensity={1.1} rotation={[0, 0, -0.62]} />
        <Box position={[0.19, -0.075, 0.035]} size={[0.2, 0.045, 0.01]} color={color} emissive={color} emissiveIntensity={1.1} rotation={[0, 0, 0.62]} />
      </group>
    </Float>
  );
}

function Room({ reducedMotion }) {
  const group = useRef();
  useFrame((state, delta) => {
    if (!group.current || reducedMotion) return;
    const t = state.clock.elapsedTime;
    const targetY = Math.sin(t * 0.22) * 0.14 + state.pointer.x * 0.16;
    const targetX = state.pointer.y * -0.05;
    group.current.rotation.y = THREE.MathUtils.damp(group.current.rotation.y, targetY, 2.2, delta);
    group.current.rotation.x = THREE.MathUtils.damp(group.current.rotation.x, targetX, 2.2, delta);
    group.current.position.y = Math.sin(t * 0.7) * 0.045;
  });

  return (
    <group ref={group} position={[0, -1.55, 0]} rotation={[0, -0.42, 0]}>
      {/* floor + rug */}
      <RoundedBox args={[6.4, 0.22, 5.2]} radius={0.08} position={[0, -0.11, 0]} receiveShadow>
        <meshStandardMaterial color="#1c2a4a" roughness={0.85} />
      </RoundedBox>
      <mesh position={[0.1, 0.012, 0.65]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <circleGeometry args={[1.85, 40]} />
        <meshStandardMaterial color="#0f2e33" roughness={0.95} />
      </mesh>
      {/* back + side wall */}
      <Box position={[0, 1.9, -2.52]} size={[6.4, 3.8, 0.16]} color="#101b31" roughness={0.92} />
      <Box position={[-3.12, 1.9, 0]} size={[0.16, 3.8, 5.2]} color="#0c1628" roughness={0.92} />
      {/* window with night glow on back wall */}
      <group position={[1.95, 2.55, -2.42]}>
        <RoundedBox args={[1.55, 1.5, 0.07]} radius={0.04}>
          <meshStandardMaterial color="#1e293b" roughness={0.5} />
        </RoundedBox>
        <mesh position={[0, 0, 0.045]}>
          <planeGeometry args={[1.36, 1.31]} />
          <meshStandardMaterial color="#0b2a44" emissive="#155e75" emissiveIntensity={0.75} roughness={0.2} />
        </mesh>
        <Box position={[0, 0, 0.055]} size={[0.05, 1.31, 0.01]} color="#1e293b" />
        <Box position={[0, 0, 0.055]} size={[1.36, 0.05, 0.01]} color="#1e293b" />
        <mesh position={[0.38, 0.36, 0.06]}>
          <circleGeometry args={[0.14, 24]} />
          <meshStandardMaterial color="#fef9c3" emissive="#fde68a" emissiveIntensity={1.6} />
        </mesh>
      </group>
      {/* poster frame */}
      <group position={[-1.55, 2.75, -2.42]}>
        <RoundedBox args={[1.15, 0.82, 0.06]} radius={0.03}>
          <meshStandardMaterial color="#134e4a" roughness={0.6} />
        </RoundedBox>
        <Box position={[0, 0.14, 0.04]} size={[0.78, 0.09, 0.01]} color="#2dd4bf" emissive="#2dd4bf" emissiveIntensity={0.7} />
        <Box position={[-0.12, -0.08, 0.04]} size={[0.55, 0.06, 0.01]} color="#cbd5e1" emissive="#cbd5e1" emissiveIntensity={0.45} />
        <Box position={[-0.2, -0.24, 0.04]} size={[0.38, 0.06, 0.01]} color="#94a3b8" emissive="#94a3b8" emissiveIntensity={0.4} />
      </group>

      {/* desk */}
      <group position={[0.15, 0, -0.55]}>
        <RoundedBox args={[3.9, 0.14, 1.55]} radius={0.04} position={[0, 1.32, 0]} castShadow receiveShadow>
          <meshStandardMaterial color="#4a3527" roughness={0.62} />
        </RoundedBox>
        {[-1.78, 1.78].map((x) => (
          <Box key={x} position={[x, 0.64, 0]} size={[0.13, 1.28, 1.3]} color="#2b211c" roughness={0.7} />
        ))}
        <Monitor position={[-0.35, 2.32, -0.32]} rotationY={0.1} />
        <Monitor position={[1.28, 2.3, -0.18]} rotationY={-0.42} accent="#38bdf8" />
        <Keyboard position={[-0.3, 1.44, 0.42]} />
        {/* mouse */}
        <mesh position={[0.78, 1.44, 0.45]} scale={[1, 0.55, 1.45]} castShadow>
          <sphereGeometry args={[0.13, 20, 16]} />
          <meshStandardMaterial color="#1f2937" roughness={0.35} metalness={0.3} />
        </mesh>
        {/* mug */}
        <group position={[-1.45, 1.52, 0.35]}>
          <mesh castShadow>
            <cylinderGeometry args={[0.14, 0.12, 0.26, 20]} />
            <meshStandardMaterial color="#0f766e" roughness={0.45} />
          </mesh>
          <mesh position={[0.16, 0, 0]} rotation={[0, 0, 0]}>
            <torusGeometry args={[0.09, 0.025, 10, 20, Math.PI]} />
            <meshStandardMaterial color="#0f766e" roughness={0.45} />
          </mesh>
        </group>
        {/* notebook + pen */}
        <Box position={[1.35, 1.42, 0.48]} size={[0.62, 0.035, 0.45]} color="#e7e5e4" roughness={0.85} rotation={[0, -0.25, 0]} />
        <Box position={[1.35, 1.45, 0.48]} size={[0.5, 0.012, 0.05]} color="#2dd4bf" rotation={[0, -0.25, 0]} />
        <Lamp position={[-1.88, 1.39, -0.05]} />
        {/* PC tower with glowing strip */}
        <group position={[2.25, 0.62, -0.35]}>
          <RoundedBox args={[0.62, 1.24, 1.05]} radius={0.05} castShadow>
            <meshStandardMaterial color="#111827" roughness={0.35} metalness={0.5} />
          </RoundedBox>
          <Box position={[-0.32, 0, 0.3]} size={[0.015, 1.02, 0.07]} color="#2dd4bf" emissive="#2dd4bf" emissiveIntensity={1.8} />
          <mesh position={[-0.32, 0.28, -0.18]} rotation={[0, -Math.PI / 2, 0]}>
            <torusGeometry args={[0.2, 0.028, 10, 32]} />
            <meshStandardMaterial color="#38bdf8" emissive="#38bdf8" emissiveIntensity={1.4} />
          </mesh>
        </group>
      </group>

      <Chair position={[-0.15, 0, 1.25]} />
      <Shelf position={[-2.35, 0.02, -1.95]} />
      {/* floor plant */}
      <group position={[2.65, 0, 1.55]}>
        <mesh position={[0, 0.28, 0]} castShadow>
          <cylinderGeometry args={[0.34, 0.26, 0.56, 20]} />
          <meshStandardMaterial color="#78350f" roughness={0.8} />
        </mesh>
        {[0, 1, 2, 3, 4, 5].map((i) => {
          const a = (i / 6) * Math.PI * 2;
          return (
            <mesh key={i} position={[Math.cos(a) * 0.24, 1.0, Math.sin(a) * 0.24]}
              rotation={[Math.sin(a) * 0.6, 0, Math.cos(a) * 0.6]} castShadow>
              <coneGeometry args={[0.16, 0.95, 10]} />
              <meshStandardMaterial color={i % 2 ? '#15803d' : '#16a34a'} roughness={0.75} />
            </mesh>
          );
        })}
      </group>

      <FloatingPanel position={[-2.15, 3.35, 0.7]} color="#2dd4bf" />
      <FloatingPanel position={[2.45, 3.55, 0.35]} color="#38bdf8" speed={1.3} />
    </group>
  );
}

export default function DeskScene() {
  const reducedMotion = typeof window !== 'undefined'
    && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const isMobile = typeof window !== 'undefined' && window.innerWidth < 768;

  return (
    <Canvas
      shadows
      dpr={isMobile ? [1, 1.4] : [1, 1.8]}
      camera={{ position: [6.8, 5.4, 7.6], fov: 38 }}
      frameloop={reducedMotion ? 'demand' : 'always'}
      gl={{ antialias: true, alpha: true }}
      style={{ background: 'transparent' }}
      aria-label="3D developer desk scene"
    >
      <ambientLight intensity={0.8} />
      <hemisphereLight args={['#bae6fd', '#1e293b', 0.55]} />
      <directionalLight position={[5, 8, 4]} intensity={1.65} color="#e0f2fe" castShadow
        shadow-mapSize={[1024, 1024]} shadow-camera-left={-6} shadow-camera-right={6}
        shadow-camera-top={6} shadow-camera-bottom={-6} />
      <pointLight position={[-5, 3.5, 4]} intensity={14} distance={14} color="#2dd4bf" />
      <pointLight position={[4, 2, -3]} intensity={8} distance={12} color="#38bdf8" />
      <Stars radius={42} depth={26} count={isMobile ? 900 : 2200} factor={3.2} saturation={0.35} fade speed={reducedMotion ? 0 : 0.55} />
      <Room reducedMotion={reducedMotion} />
      <ContactShadows position={[0, -1.72, 0]} opacity={0.5} scale={13} blur={2.6} far={4.2} color="#020617" />
    </Canvas>
  );
}
