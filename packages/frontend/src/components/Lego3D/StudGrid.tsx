import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { STUD_GEOMETRY, PLASTIC } from "./materials";

interface StudGridProps {
  rows: number;
  cols: number;
  color: string;
  position?: [number, number, number];
}

export function StudGrid({
  rows,
  cols,
  color,
  position = [0, 0, 0],
}: StudGridProps) {
  const ref = useRef<THREE.InstancedMesh>(null);
  const count = rows * cols;

  const positions = useMemo(() => {
    const arr: [number, number, number][] = [];
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        arr.push([c - (cols - 1) / 2, 0, r - (rows - 1) / 2]);
      }
    }
    return arr;
  }, [rows, cols]);

  useEffect(() => {
    const mesh = ref.current;
    if (!mesh) return;
    const dummy = new THREE.Object3D();
    positions.forEach((pos, i) => {
      dummy.position.set(pos[0], pos[1], pos[2]);
      dummy.updateMatrix();
      mesh.setMatrixAt(i, dummy.matrix);
    });
    mesh.instanceMatrix.needsUpdate = true;
  }, [positions]);

  return (
    <group position={position}>
      <instancedMesh
        ref={ref}
        args={[STUD_GEOMETRY, undefined, count]}
        castShadow
      >
        <meshPhysicalMaterial color={color} {...PLASTIC} />
      </instancedMesh>
    </group>
  );
}
