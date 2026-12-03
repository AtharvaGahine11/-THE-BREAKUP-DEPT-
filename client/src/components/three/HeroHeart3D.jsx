import { useMemo, useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import * as THREE from 'three';

function GlassHeartMesh() {
  const meshRef = useRef(null);

  const geometry = useMemo(() => {
    const shape = new THREE.Shape();
    shape.moveTo(0, 0.42);
    shape.bezierCurveTo(0.08, 0.95, 0.95, 0.98, 1.0, 0.3);
    shape.bezierCurveTo(1.03, -0.25, 0.42, -0.68, 0, -1.05);
    shape.bezierCurveTo(-0.42, -0.68, -1.03, -0.25, -1.0, 0.3);
    shape.bezierCurveTo(-0.95, 0.98, -0.08, 0.95, 0, 0.42);

    const extrude = new THREE.ExtrudeGeometry(shape, {
      depth: 0.34,
      bevelEnabled: true,
      bevelSegments: 5,
      steps: 2,
      bevelSize: 0.14,
      bevelThickness: 0.16,
      curveSegments: 28,
    });
    extrude.center();
    return extrude;
  }, []);

  useFrame((state, delta) => {
    if (!meshRef.current) return;
    const t = state.clock.elapsedTime;
    meshRef.current.rotation.y += delta * 0.45;
    meshRef.current.rotation.z = Math.sin(t * 0.8) * 0.06;
    meshRef.current.position.y = Math.sin(t * 1.4) * 0.12;
  });

  return (
    <mesh ref={meshRef} geometry={geometry} scale={1.15}>
      <meshPhysicalMaterial
        color="#E88BA5"
        emissive="#65152C"
        emissiveIntensity={0.35}
        roughness={0.14}
        metalness={0.12}
        transparent
        opacity={0.88}
        clearcoat={1}
        clearcoatRoughness={0.12}
      />
    </mesh>
  );
}

export function HeroHeart3D({ inView = true, isMobile = false }) {
  return (
    <div
      className="hero__heart-stage"
      data-testid="hero-heart-3d"
      role="img"
      aria-label="Interactive 3D glass heart emblem"
    >
      <Canvas
        dpr={isMobile ? [1, 1.5] : [1, 2]}
        frameloop={inView ? 'always' : 'demand'}
        camera={{ position: [0, 0, 4.1], fov: 42 }}
        gl={{ alpha: true, antialias: true, powerPreference: 'high-performance' }}
      >
        <ambientLight intensity={0.75} color="#FFF3ED" />
        <directionalLight position={[3, 4, 4]} intensity={1.9} color="#F5C6D2" />
        <pointLight position={[-3, -2, 3]} intensity={1.5} color="#E88BA5" />
        <pointLight position={[0, 2, -2]} intensity={1.1} color="#65152C" />
        <GlassHeartMesh />
      </Canvas>
    </div>
  );
}

export default HeroHeart3D;
