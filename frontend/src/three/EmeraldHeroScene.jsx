import React, { useMemo, useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Float, MeshDistortMaterial, Sparkles } from '@react-three/drei';
import * as THREE from 'three';

function HolographicSphere({ mouse }) {
  const outerRef = useRef();
  const ring1Ref = useRef();
  const ring2Ref = useRef();
  const coreRef = useRef();

  useFrame((state, delta) => {
    const t = state.clock.getElapsedTime();
    if (outerRef.current) {
      outerRef.current.rotation.y += delta * 0.22;
      outerRef.current.rotation.x = THREE.MathUtils.lerp(
        outerRef.current.rotation.x,
        mouse.current.y * 0.28,
        0.06
      );
      outerRef.current.rotation.z = THREE.MathUtils.lerp(
        outerRef.current.rotation.z,
        -mouse.current.x * 0.16,
        0.06
      );
    }
    if (coreRef.current) {
      coreRef.current.rotation.y -= delta * 0.35;
      coreRef.current.rotation.x = Math.sin(t * 0.5) * 0.18;
    }
    if (ring1Ref.current) {
      ring1Ref.current.rotation.z += delta * 0.28;
      ring1Ref.current.rotation.x = Math.PI / 2.6 + Math.sin(t * 0.4) * 0.1;
    }
    if (ring2Ref.current) {
      ring2Ref.current.rotation.z -= delta * 0.2;
      ring2Ref.current.rotation.y = Math.PI / 3 + Math.cos(t * 0.35) * 0.12;
    }
  });

  return (
    <group>
      {/* Inner dark metallic core with emerald glow */}
      <mesh ref={coreRef} scale={0.96}>
        <icosahedronGeometry args={[1, 2]} />
        <MeshDistortMaterial
          color="#0F2A20"
          emissive="#00C897"
          emissiveIntensity={0.45}
          metalness={0.88}
          roughness={0.2}
          distort={0.22}
          speed={1.8}
        />
      </mesh>

      {/* Emerald glass wireframe holographic shell */}
      <mesh ref={outerRef} scale={1.58}>
        <icosahedronGeometry args={[1, 2]} />
        <meshStandardMaterial
          color="#00C897"
          emissive="#00C897"
          emissiveIntensity={0.55}
          wireframe
          transparent
          opacity={0.45}
        />
      </mesh>

      {/* Subtle emerald atmospheric halo */}
      <mesh scale={1.72}>
        <sphereGeometry args={[1, 32, 32]} />
        <meshBasicMaterial color="#00C897" transparent opacity={0.055} side={THREE.BackSide} />
      </mesh>

      {/* Gold orbital rings */}
      <mesh ref={ring1Ref}>
        <torusGeometry args={[2.18, 0.018, 12, 96]} />
        <meshStandardMaterial
          color="#D6B779"
          emissive="#D6B779"
          emissiveIntensity={0.35}
          metalness={0.95}
          roughness={0.18}
        />
      </mesh>
      <mesh ref={ring2Ref}>
        <torusGeometry args={[2.5, 0.012, 12, 96]} />
        <meshStandardMaterial
          color="#A5F3D0"
          emissive="#00C897"
          emissiveIntensity={0.4}
          transparent
          opacity={0.65}
          metalness={0.8}
          roughness={0.2}
        />
      </mesh>
    </group>
  );
}

function FloatingSatellites() {
  const satellites = useMemo(
    () => [
      { pos: [-2.7, 1.35, -0.6], scale: 0.24, color: '#D6B779', geo: 'oct' },
      { pos: [2.85, 0.9, -1.0], scale: 0.2, color: '#00C897', geo: 'ico' },
      { pos: [-2.3, -1.4, 0.3], scale: 0.18, color: '#A5F3D0', geo: 'torus' },
      { pos: [2.45, -1.3, 0.2], scale: 0.26, color: '#D6B779', geo: 'oct' },
    ],
    []
  );

  return (
    <>
      {satellites.map((s, idx) => (
        <Float key={idx} speed={1.6 + idx * 0.3} rotationIntensity={1.1} floatIntensity={1.1}>
          <mesh position={s.pos} scale={s.scale}>
            {s.geo === 'oct' && <octahedronGeometry args={[1, 0]} />}
            {s.geo === 'ico' && <icosahedronGeometry args={[1, 0]} />}
            {s.geo === 'torus' && <torusGeometry args={[0.85, 0.28, 12, 24]} />}
            <meshStandardMaterial
              color={s.color}
              emissive={s.color}
              emissiveIntensity={0.3}
              metalness={0.88}
              roughness={0.22}
            />
          </mesh>
        </Float>
      ))}
    </>
  );
}

function CameraRig({ mouse }) {
  useFrame((state) => {
    state.camera.position.x = THREE.MathUtils.lerp(
      state.camera.position.x,
      mouse.current.x * 0.65,
      0.04
    );
    state.camera.position.y = THREE.MathUtils.lerp(
      state.camera.position.y,
      mouse.current.y * 0.45,
      0.04
    );
    state.camera.lookAt(0, 0, 0);
  });
  return null;
}

class SceneErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }
  static getDerivedStateFromError() {
    return { hasError: true };
  }
  render() {
    if (this.state.hasError) return this.props.fallback;
    return this.props.children;
  }
}

export default function EmeraldHeroScene({ fallback }) {
  const mouse = useRef({ x: 0, y: 0 });

  const handlePointerMove = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    mouse.current.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    mouse.current.y = -(((e.clientY - rect.top) / rect.height) * 2 - 1);
  };

  return (
    <SceneErrorBoundary fallback={fallback}>
      <div className="w-full h-full" onPointerMove={handlePointerMove}>
        <Canvas
          camera={{ position: [0, 0, 6.2], fov: 46 }}
          dpr={[1, 1.75]}
          gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
        >
          <ambientLight intensity={0.45} color="#A5F3D0" />
          <pointLight position={[5, 5, 5]} intensity={2.2} color="#00C897" />
          <pointLight position={[-5, -3, 3]} intensity={1.4} color="#D6B779" />
          <directionalLight position={[0, 4, 2]} intensity={0.9} color="#F2F5F1" />

          <HolographicSphere mouse={mouse} />
          <FloatingSatellites />

          {/* Emerald & Gold animated particles */}
          <Sparkles count={70} scale={7.5} size={2.2} speed={0.35} color="#00C897" opacity={0.65} />
          <Sparkles count={35} scale={6.5} size={2.6} speed={0.28} color="#D6B779" opacity={0.6} />

          <CameraRig mouse={mouse} />
        </Canvas>
      </div>
    </SceneErrorBoundary>
  );
}
