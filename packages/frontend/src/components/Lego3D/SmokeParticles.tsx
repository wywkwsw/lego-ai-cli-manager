import { useRef, useMemo } from "react";
import * as THREE from "three";
import { useFrame } from "@react-three/fiber";

interface SmokeParticlesProps {
  position: [number, number, number];
  count?: number;
  color?: string;
}

const PARTICLE_LIFE = 3.0;

export function SmokeParticles({
  position,
  count = 18,
  color = "#b0b8c8",
}: SmokeParticlesProps) {
  const meshRef = useRef<THREE.InstancedMesh>(null);

  const particles = useMemo(() => {
    return Array.from({ length: count }, () => ({
      age: Math.random() * PARTICLE_LIFE,
      speed: 0.3 + Math.random() * 0.4,
      drift: (Math.random() - 0.5) * 0.3,
      driftZ: (Math.random() - 0.5) * 0.3,
      startScale: 0.08 + Math.random() * 0.06,
    }));
  }, [count]);

  const dummy = useMemo(() => new THREE.Object3D(), []);

  useFrame((_, delta) => {
    const mesh = meshRef.current;
    if (!mesh) return;

    for (let i = 0; i < count; i++) {
      const p = particles[i];
      p.age += delta;
      if (p.age > PARTICLE_LIFE) p.age -= PARTICLE_LIFE;

      const t = p.age / PARTICLE_LIFE;
      const y = t * 2.5;
      const x = Math.sin(p.age * 1.2) * p.drift * t;
      const z = Math.cos(p.age * 0.9) * p.driftZ * t;
      const scale = p.startScale * (1 + t * 3);
      const opacity = t < 0.15 ? t / 0.15 : 1 - (t - 0.15) / 0.85;

      dummy.position.set(x, y, z);
      dummy.scale.setScalar(scale * (1 + opacity));
      dummy.updateMatrix();
      mesh.setMatrixAt(i, dummy.matrix);
    }
    mesh.instanceMatrix.needsUpdate = true;
  });

  return (
    <group position={position}>
      <instancedMesh ref={meshRef} args={[undefined, undefined, count]}>
        <sphereGeometry args={[1, 8, 6]} />
        <meshBasicMaterial
          color={color}
          transparent
          opacity={0.2}
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </instancedMesh>
    </group>
  );
}
