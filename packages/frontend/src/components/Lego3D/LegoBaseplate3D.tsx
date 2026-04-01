import { useMemo, useRef, useEffect } from "react";
import * as THREE from "three";
import { STUD_GEOMETRY, PLASTIC, getRoundedBoxGeometry } from "./materials";

interface LegoBaseplate3DProps {
  rows?: number;
  cols?: number;
}

export function LegoBaseplate3D({
  rows = 32,
  cols = 32,
}: LegoBaseplate3DProps) {
  const studRef = useRef<THREE.InstancedMesh>(null);
  const count = rows * cols;

  const plateGeo = useMemo(
    () => getRoundedBoxGeometry(cols + 0.5, 0.32, rows + 0.5, 0.08),
    [rows, cols],
  );

  const positions = useMemo(() => {
    const arr: THREE.Matrix4[] = [];
    const dummy = new THREE.Object3D();
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        dummy.position.set(c - (cols - 1) / 2, 0.16, r - (rows - 1) / 2);
        dummy.updateMatrix();
        arr.push(dummy.matrix.clone());
      }
    }
    return arr;
  }, [rows, cols]);

  useEffect(() => {
    const mesh = studRef.current;
    if (!mesh) return;
    positions.forEach((mat, i) => mesh.setMatrixAt(i, mat));
    mesh.instanceMatrix.needsUpdate = true;
  }, [positions]);

  return (
    <group>
      <mesh geometry={plateGeo} position={[0, 0.075, 0]} receiveShadow>
        <meshPhysicalMaterial
          color="#1a7a3a"
          {...PLASTIC}
          roughness={0.45}
          clearcoat={0.3}
        />
      </mesh>

      <instancedMesh
        ref={studRef}
        args={[STUD_GEOMETRY, undefined, count]}
        castShadow
        receiveShadow
      >
        <meshPhysicalMaterial color="#1f8a42" {...PLASTIC} />
      </instancedMesh>
    </group>
  );
}
