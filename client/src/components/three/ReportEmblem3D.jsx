import { useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';

function SealMesh() {
  const ref = useRef(null);
  useFrame((state, delta) => {
    if (ref.current) {
      ref.current.rotation.y += delta * 0.55;
      ref.current.rotation.x += delta * 0.2;
      ref.current.position.y = Math.sin(state.clock.elapsedTime * 1.4) * 0.08;
    }
  });

  return (
    <mesh ref={ref}>
      <octahedronGeometry args={[0.92, 0]} />
      <meshPhysicalMaterial
        color="#E88BA5"
        emissive="#65152C"
        emissiveIntensity={0.3}
        roughness={0.18}
        metalness={0.25}
        clearcoat={0.9}
      />
    </mesh>
  );
}

export function ReportEmblem3D({ inView = true, isMobile = false }) {
  return (
    <div
      style={{ width: '78px', height: '78px', flexShrink: 0 }}
      data-testid="report-emblem-3d"
      aria-hidden="true"
    >
      <Canvas
        dpr={isMobile ? [1, 1.5] : [1, 2]}
        frameloop={inView ? 'always' : 'demand'}
        camera={{ position: [0, 0, 2.8], fov: 40 }}
        gl={{ alpha: true, antialias: true }}
      >
        <ambientLight intensity={0.8} color="#FFF3ED" />
        <directionalLight position={[2, 3, 4]} intensity={1.8} color="#F5C6D2" />
        <pointLight position={[-2, -2, 2]} intensity={1.2} color="#65152C" />
        <SealMesh />
      </Canvas>
    </div>
  );
}

export default ReportEmblem3D;
