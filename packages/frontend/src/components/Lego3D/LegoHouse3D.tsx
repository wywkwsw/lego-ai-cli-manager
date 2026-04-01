import { useMemo, useRef, useEffect, useState } from "react";
import * as THREE from "three";
import { useFrame } from "@react-three/fiber";
import type { Project } from "@ai-cli-manager/shared";
import {
  STUD_GEOMETRY,
  PLASTIC,
  adjustHex,
  getRoundedBoxGeometry,
} from "./materials";

interface LegoHouse3DProps {
  project: Project;
  position: [number, number, number];
  isSelected: boolean;
  isActive: boolean;
  onClick: () => void;
}

const W = 6;
const D = 4;
const FOUNDATION_H = 0.35;
const LAYER_H = 1.0;
const LAYERS = 3;
const WALL_TOP = FOUNDATION_H + LAYERS * LAYER_H;
const ROOF_H = 2.0;
const STUD_ROWS = D;
const STUD_COLS = W;

function BrickLayer({
  y,
  width,
  depth,
  height,
  color,
  studColor,
}: {
  y: number;
  width: number;
  depth: number;
  height: number;
  color: string;
  studColor: string;
}) {
  const studRef = useRef<THREE.InstancedMesh>(null);
  const count = STUD_ROWS * STUD_COLS;
  const brickGeo = useMemo(
    () => getRoundedBoxGeometry(width, height, depth, 0.05),
    [width, height, depth],
  );

  const matrices = useMemo(() => {
    const arr: THREE.Matrix4[] = [];
    const dummy = new THREE.Object3D();
    for (let r = 0; r < STUD_ROWS; r++) {
      for (let c = 0; c < STUD_COLS; c++) {
        dummy.position.set(c - (STUD_COLS - 1) / 2, 0, r - (STUD_ROWS - 1) / 2);
        dummy.updateMatrix();
        arr.push(dummy.matrix.clone());
      }
    }
    return arr;
  }, []);

  useEffect(() => {
    const mesh = studRef.current;
    if (!mesh) return;
    matrices.forEach((m, i) => mesh.setMatrixAt(i, m));
    mesh.instanceMatrix.needsUpdate = true;
  }, [matrices]);

  return (
    <group position={[0, y, 0]}>
      <mesh geometry={brickGeo} castShadow receiveShadow>
        <meshPhysicalMaterial color={color} {...PLASTIC} />
      </mesh>
      <group position={[0, height, 0]}>
        <instancedMesh
          ref={studRef}
          args={[STUD_GEOMETRY, undefined, count]}
          castShadow
        >
          <meshPhysicalMaterial color={studColor} {...PLASTIC} />
        </instancedMesh>
      </group>
    </group>
  );
}

function Roof({
  y,
  color,
  edgeColor,
}: {
  y: number;
  color: string;
  edgeColor: string;
}) {
  const geometry = useMemo(() => {
    const hw = (W + 0.8) / 2;
    const hd = (D + 0.8) / 2;
    const h = ROOF_H;

    const shape = new THREE.Shape();
    shape.moveTo(-hw, -hd);
    shape.lineTo(hw, -hd);
    shape.lineTo(hw, hd);
    shape.lineTo(-hw, hd);
    shape.closePath();

    const pts = shape.getPoints();
    const geo = new THREE.ExtrudeGeometry(shape, {
      depth: 0.01,
      bevelEnabled: false,
    });
    geo.dispose();

    const vertices = new Float32Array([
      -hw,
      0,
      -hd,
      -hw,
      0,
      hd,
      0,
      h,
      hd,
      -hw,
      0,
      -hd,
      0,
      h,
      hd,
      0,
      h,
      -hd,
      hw,
      0,
      -hd,
      0,
      h,
      -hd,
      0,
      h,
      hd,
      hw,
      0,
      -hd,
      0,
      h,
      hd,
      hw,
      0,
      hd,
      -hw,
      0,
      hd,
      hw,
      0,
      hd,
      0,
      h,
      hd,
      hw,
      0,
      -hd,
      -hw,
      0,
      -hd,
      0,
      h,
      -hd,
      -hw,
      0,
      -hd,
      hw,
      0,
      -hd,
      hw,
      0,
      hd,
      -hw,
      0,
      -hd,
      hw,
      0,
      hd,
      -hw,
      0,
      hd,
    ]);

    const roofGeo = new THREE.BufferGeometry();
    roofGeo.setAttribute("position", new THREE.BufferAttribute(vertices, 3));
    roofGeo.computeVertexNormals();

    void pts;
    return roofGeo;
  }, []);

  const ridgeGeo = useMemo(
    () => getRoundedBoxGeometry(0.18, 0.12, D + 0.8, 0.04),
    [],
  );

  return (
    <group position={[0, y, 0]}>
      <mesh geometry={geometry} castShadow receiveShadow>
        <meshPhysicalMaterial
          color={color}
          {...PLASTIC}
          side={THREE.DoubleSide}
        />
      </mesh>
      <mesh geometry={ridgeGeo} position={[0, ROOF_H, 0]} castShadow>
        <meshPhysicalMaterial color={edgeColor} {...PLASTIC} />
      </mesh>
    </group>
  );
}

function Window({
  position,
  frameColor,
  glassColor,
}: {
  position: [number, number, number];
  frameColor: string;
  glassColor: string;
}) {
  const frameGeo = useMemo(
    () => getRoundedBoxGeometry(1.2, 0.9, 0.18, 0.04),
    [],
  );
  const glassGeo = useMemo(
    () => getRoundedBoxGeometry(0.95, 0.7, 0.06, 0.02),
    [],
  );
  const barVGeo = useMemo(
    () => getRoundedBoxGeometry(0.08, 0.9, 0.04, 0.01),
    [],
  );
  const barHGeo = useMemo(
    () => getRoundedBoxGeometry(1.2, 0.08, 0.04, 0.01),
    [],
  );

  return (
    <group position={position}>
      <mesh geometry={frameGeo} castShadow>
        <meshPhysicalMaterial color={frameColor} {...PLASTIC} />
      </mesh>
      <mesh geometry={glassGeo} position={[0, 0, 0.02]}>
        <meshPhysicalMaterial
          color={glassColor}
          roughness={0.12}
          metalness={0.02}
          transparent
          opacity={0.4}
          clearcoat={0.6}
          clearcoatRoughness={0.12}
          envMapIntensity={0.6}
          ior={1.45}
          thickness={0.5}
          transmission={0.5}
        />
      </mesh>
      <mesh geometry={barVGeo} position={[0, 0, 0.06]}>
        <meshPhysicalMaterial color={frameColor} {...PLASTIC} />
      </mesh>
      <mesh geometry={barHGeo} position={[0, 0, 0.06]}>
        <meshPhysicalMaterial color={frameColor} {...PLASTIC} />
      </mesh>
    </group>
  );
}

function Door({
  position,
  color,
  handleColor,
}: {
  position: [number, number, number];
  color: string;
  handleColor: string;
}) {
  const doorGeo = useMemo(
    () => getRoundedBoxGeometry(1.6, 2.0, 0.18, 0.05),
    [],
  );
  const panelGeo = useMemo(
    () => getRoundedBoxGeometry(1.2, 0.7, 0.04, 0.03),
    [],
  );

  return (
    <group position={position}>
      <mesh geometry={doorGeo} castShadow>
        <meshPhysicalMaterial color={color} {...PLASTIC} />
      </mesh>
      <mesh geometry={panelGeo} position={[0, 0.15, 0.06]}>
        <meshPhysicalMaterial color={adjustHex(color, -12)} {...PLASTIC} />
      </mesh>
      <mesh geometry={panelGeo} position={[0, -0.55, 0.06]}>
        <meshPhysicalMaterial color={adjustHex(color, -12)} {...PLASTIC} />
      </mesh>
      <mesh position={[0.5, 0, 0.12]}>
        <sphereGeometry args={[0.1, 14, 10]} />
        <meshPhysicalMaterial
          color={handleColor}
          roughness={0.12}
          metalness={0.7}
          envMapIntensity={1.0}
        />
      </mesh>
    </group>
  );
}

function Chimney({
  position,
  color,
  studColor,
}: {
  position: [number, number, number];
  color: string;
  studColor: string;
}) {
  const studRef = useRef<THREE.InstancedMesh>(null);
  const bodyGeo = useMemo(() => getRoundedBoxGeometry(1.0, 1.6, 1.0, 0.05), []);
  const capGeo = useMemo(() => getRoundedBoxGeometry(1.2, 0.12, 1.2, 0.03), []);

  useEffect(() => {
    const mesh = studRef.current;
    if (!mesh) return;
    const dummy = new THREE.Object3D();
    [
      [-0.25, 0, -0.25],
      [0.25, 0, -0.25],
      [-0.25, 0, 0.25],
      [0.25, 0, 0.25],
    ].forEach(([x, y, z], i) => {
      dummy.position.set(x, y, z);
      dummy.updateMatrix();
      mesh.setMatrixAt(i, dummy.matrix);
    });
    mesh.instanceMatrix.needsUpdate = true;
  }, []);

  return (
    <group position={position}>
      <mesh geometry={bodyGeo} castShadow>
        <meshPhysicalMaterial color={color} {...PLASTIC} />
      </mesh>
      <mesh geometry={capGeo} position={[0, 0.85, 0]} castShadow>
        <meshPhysicalMaterial color={adjustHex(color, -20)} {...PLASTIC} />
      </mesh>
      <group position={[0, 0.91, 0]}>
        <instancedMesh
          ref={studRef}
          args={[STUD_GEOMETRY, undefined, 4]}
          castShadow
        >
          <meshPhysicalMaterial color={studColor} {...PLASTIC} />
        </instancedMesh>
      </group>
    </group>
  );
}

function SelectionRing({ color }: { color: string }) {
  const ref = useRef<THREE.Mesh>(null);

  useFrame((_, delta) => {
    if (ref.current) {
      ref.current.rotation.y += delta * 0.8;
    }
  });

  return (
    <mesh ref={ref} position={[0, 0.02, 0]} rotation={[-Math.PI / 2, 0, 0]}>
      <ringGeometry args={[4.2, 4.5, 48]} />
      <meshBasicMaterial
        color={color}
        transparent
        opacity={0.6}
        side={THREE.DoubleSide}
      />
    </mesh>
  );
}

export function LegoHouse3D({
  project,
  position,
  isSelected,
  isActive,
  onClick,
}: LegoHouse3DProps) {
  const [hovered, setHovered] = useState(false);
  const groupRef = useRef<THREE.Group>(null);
  const base = project.color;

  const colors = useMemo(
    () => ({
      foundation: adjustHex(base, -55),
      foundationStud: adjustHex(base, -40),
      wall1: adjustHex(base, 18),
      wall2: adjustHex(base, 35),
      stud1: adjustHex(base, 10),
      stud2: adjustHex(base, 50),
      roof: adjustHex(base, -40),
      roofEdge: adjustHex(base, -55),
      door: adjustHex(base, -70),
      doorHandle: "#c0c0c0",
      windowFrame: adjustHex(base, -25),
      windowGlass: adjustHex(base, 55),
      chimney: adjustHex(base, 18),
      chimneyStud: adjustHex(base, 10),
    }),
    [base],
  );

  useFrame((_, delta) => {
    if (!groupRef.current) return;
    const targetY = hovered ? 0.15 : 0;
    groupRef.current.position.y +=
      (targetY - groupRef.current.position.y) * Math.min(1, delta * 8);
  });

  return (
    <group position={position}>
      <group
        ref={groupRef}
        onClick={(e) => {
          e.stopPropagation();
          onClick();
        }}
        onPointerOver={(e) => {
          e.stopPropagation();
          setHovered(true);
          document.body.style.cursor = "pointer";
        }}
        onPointerOut={() => {
          setHovered(false);
          document.body.style.cursor = "default";
        }}
      >
        <BrickLayer
          y={0}
          width={W}
          depth={D}
          height={FOUNDATION_H}
          color={colors.foundation}
          studColor={colors.foundationStud}
        />

        <BrickLayer
          y={FOUNDATION_H}
          width={W}
          depth={D}
          height={LAYER_H}
          color={colors.wall1}
          studColor={colors.stud1}
        />
        <BrickLayer
          y={FOUNDATION_H + LAYER_H}
          width={W}
          depth={D}
          height={LAYER_H}
          color={colors.wall2}
          studColor={colors.stud2}
        />
        <BrickLayer
          y={FOUNDATION_H + 2 * LAYER_H}
          width={W}
          depth={D}
          height={LAYER_H}
          color={colors.wall1}
          studColor={colors.stud1}
        />

        <Roof y={WALL_TOP} color={colors.roof} edgeColor={colors.roofEdge} />

        <Door
          position={[0, FOUNDATION_H + 1.0, D / 2 + 0.01]}
          color={colors.door}
          handleColor={colors.doorHandle}
        />

        <Window
          position={[-1.8, FOUNDATION_H + 2 * LAYER_H + 0.5, D / 2 + 0.01]}
          frameColor={colors.windowFrame}
          glassColor={colors.windowGlass}
        />
        <Window
          position={[1.8, FOUNDATION_H + 2 * LAYER_H + 0.5, D / 2 + 0.01]}
          frameColor={colors.windowFrame}
          glassColor={colors.windowGlass}
        />

        <Chimney
          position={[1.8, WALL_TOP + ROOF_H * 0.45, -0.6]}
          color={colors.chimney}
          studColor={colors.chimneyStud}
        />
      </group>

      {isSelected && <SelectionRing color={base} />}
      {isActive && !isSelected && <SelectionRing color="#22c55e" />}
    </group>
  );
}
