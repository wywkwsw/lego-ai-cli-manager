import { useRef, useEffect, useMemo } from "react";
import * as THREE from "three";
import { STUD_GEOMETRY, PLASTIC, getRoundedBoxGeometry } from "./materials";

interface LegoTree3DProps {
  position: [number, number, number];
  scale?: number;
}

export function LegoTree3D({ position, scale = 1 }: LegoTree3DProps) {
  const studRef = useRef<THREE.InstancedMesh>(null);

  const trunkCapGeo = useMemo(
    () => getRoundedBoxGeometry(0.55, 0.1, 0.55, 0.03),
    [],
  );

  useEffect(() => {
    const mesh = studRef.current;
    if (!mesh) return;
    const dummy = new THREE.Object3D();
    dummy.position.set(0, 0, 0);
    dummy.updateMatrix();
    mesh.setMatrixAt(0, dummy.matrix);
    mesh.instanceMatrix.needsUpdate = true;
  }, []);

  return (
    <group position={position} scale={scale}>
      {/* Trunk */}
      <mesh position={[0, 0.9, 0]} castShadow>
        <cylinderGeometry args={[0.18, 0.25, 1.8, 12]} />
        <meshPhysicalMaterial color="#6b4423" {...PLASTIC} roughness={0.5} />
      </mesh>

      {/* Trunk top connector plate */}
      <mesh geometry={trunkCapGeo} position={[0, 1.75, 0]} castShadow>
        <meshPhysicalMaterial color="#7a5230" {...PLASTIC} />
      </mesh>

      {/* Stud connector */}
      <group position={[0, 1.8, 0]}>
        <instancedMesh
          ref={studRef}
          args={[STUD_GEOMETRY, undefined, 1]}
          castShadow
        >
          <meshPhysicalMaterial color="#7a5230" {...PLASTIC} />
        </instancedMesh>
      </group>

      {/* Lower foliage */}
      <mesh position={[0, 2.4, 0]} castShadow>
        <sphereGeometry args={[0.9, 20, 14]} />
        <meshPhysicalMaterial color="#1a8a3e" {...PLASTIC} />
      </mesh>

      {/* Upper foliage */}
      <mesh position={[0, 3.3, 0]} castShadow>
        <sphereGeometry args={[0.65, 20, 14]} />
        <meshPhysicalMaterial color="#22a84a" {...PLASTIC} />
      </mesh>

      {/* Top stud */}
      <mesh position={[0, 3.95, 0]} castShadow>
        <cylinderGeometry args={[0.12, 0.12, 0.1, 14]} />
        <meshPhysicalMaterial color="#28b854" {...PLASTIC} />
      </mesh>
    </group>
  );
}
