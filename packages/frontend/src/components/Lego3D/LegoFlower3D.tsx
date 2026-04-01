import { useMemo } from "react";
import { PLASTIC } from "./materials";

interface LegoFlower3DProps {
  position: [number, number, number];
  petalColor?: string;
  centerColor?: string;
}

export function LegoFlower3D({
  position,
  petalColor = "#ec4899",
  centerColor = "#fbbf24",
}: LegoFlower3DProps) {
  const petalAngles = useMemo(
    () => [0, 72, 144, 216, 288].map((a) => (a * Math.PI) / 180),
    [],
  );
  const petalR = 0.28;

  return (
    <group position={position}>
      {/* Stem */}
      <mesh position={[0, 0.4, 0]} castShadow>
        <cylinderGeometry args={[0.055, 0.065, 0.8, 8]} />
        <meshPhysicalMaterial color="#15803d" {...PLASTIC} roughness={0.45} />
      </mesh>

      {/* Base plate (round 1x1) */}
      <mesh position={[0, 0.82, 0]} castShadow>
        <cylinderGeometry args={[0.3, 0.3, 0.08, 16]} />
        <meshPhysicalMaterial color="#22a84a" {...PLASTIC} />
      </mesh>

      {/* Petals — slightly larger spheres with higher segments */}
      {petalAngles.map((angle, i) => (
        <mesh
          key={i}
          position={[Math.cos(angle) * petalR, 0.92, Math.sin(angle) * petalR]}
          castShadow
        >
          <sphereGeometry args={[0.15, 12, 8]} />
          <meshPhysicalMaterial color={petalColor} {...PLASTIC} />
        </mesh>
      ))}

      {/* Center — slight metallic sheen */}
      <mesh position={[0, 0.95, 0]} castShadow>
        <sphereGeometry args={[0.11, 12, 8]} />
        <meshPhysicalMaterial
          color={centerColor}
          {...PLASTIC}
          metalness={0.1}
          roughness={0.25}
        />
      </mesh>
    </group>
  );
}
