import type { ReactNode } from "react";
import { Environment, ContactShadows, SoftShadows } from "@react-three/drei";

interface LegoSceneProps {
  children: ReactNode;
}

export function LegoScene({ children }: LegoSceneProps) {
  return (
    <>
      <SoftShadows size={18} samples={12} focus={0.5} />

      <ambientLight intensity={0.25} />

      {/* Key light — warm from top-right */}
      <directionalLight
        position={[10, 16, 8]}
        intensity={1.4}
        color="#fff5e6"
        castShadow
        shadow-mapSize-width={2048}
        shadow-mapSize-height={2048}
        shadow-camera-far={80}
        shadow-camera-left={-35}
        shadow-camera-right={35}
        shadow-camera-top={35}
        shadow-camera-bottom={-35}
        shadow-bias={-0.0008}
        shadow-normalBias={0.02}
      />

      {/* Fill light — cool from left */}
      <directionalLight
        position={[-8, 10, -4]}
        intensity={0.4}
        color="#c8d8ff"
      />

      {/* Rim light — from behind for edge highlights */}
      <directionalLight
        position={[-4, 8, -12]}
        intensity={0.6}
        color="#ffe0c0"
      />

      <hemisphereLight args={["#bde0ff", "#5c4a1e", 0.15]} />

      {/* HDRI environment — drives PBR reflections on clearcoat surfaces */}
      <Environment preset="studio" environmentIntensity={0.35} />

      {children}

      {/* Soft contact shadows on ground plane */}
      <ContactShadows
        position={[0, -0.01, 0]}
        opacity={0.55}
        scale={70}
        blur={2.5}
        far={25}
        resolution={512}
        color="#1a1a2e"
      />
    </>
  );
}
