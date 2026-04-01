import * as THREE from "three";

export const PLASTIC = {
  roughness: 0.38,
  metalness: 0,
  clearcoat: 0.4,
  clearcoatRoughness: 0.25,
  envMapIntensity: 0.5,
  reflectivity: 0.4,
} as const;

/**
 * Stud geometry with chamfered top edge — a cylinder with a beveled ring
 * on top for more realistic light catch.
 */
function createStudGeometry(): THREE.BufferGeometry {
  const r = 0.24;
  const h = 0.17;
  const bevel = 0.03;
  const segments = 20;

  const points = [
    new THREE.Vector2(0, 0),
    new THREE.Vector2(r, 0),
    new THREE.Vector2(r, h - bevel),
    new THREE.Vector2(r - bevel, h),
    new THREE.Vector2(0, h),
  ];

  const geo = new THREE.LatheGeometry(points, segments);
  geo.translate(0, 0, 0);
  return geo;
}

export const STUD_GEOMETRY = createStudGeometry();

const _matCache = new Map<string, THREE.MeshPhysicalMaterial>();

export function getCachedMaterial(color: string): THREE.MeshPhysicalMaterial {
  let mat = _matCache.get(color);
  if (!mat) {
    mat = new THREE.MeshPhysicalMaterial({ color, ...PLASTIC });
    _matCache.set(color, mat);
  }
  return mat;
}

export function adjustHex(hex: string, amount: number): string {
  const n = parseInt(hex.replace("#", ""), 16);
  const r = Math.max(0, Math.min(255, ((n >> 16) & 255) + amount));
  const g = Math.max(0, Math.min(255, ((n >> 8) & 255) + amount));
  const b = Math.max(0, Math.min(255, (n & 255) + amount));
  return `#${[r, g, b].map((c) => c.toString(16).padStart(2, "0")).join("")}`;
}

const _roundedBoxCache = new Map<string, THREE.BufferGeometry>();

/**
 * Cached rounded box geometry with consistent bevel for LEGO bricks.
 * Uses ExtrudeGeometry with bevel to create soft edges.
 */
export function getRoundedBoxGeometry(
  width: number,
  height: number,
  depth: number,
  bevelRadius = 0.04,
): THREE.BufferGeometry {
  const key = `${width}-${height}-${depth}-${bevelRadius}`;
  let geo = _roundedBoxCache.get(key);
  if (geo) return geo;

  const hw = width / 2 - bevelRadius;
  const hd = depth / 2 - bevelRadius;

  const shape = new THREE.Shape();
  shape.moveTo(-hw, -hd);
  shape.lineTo(hw, -hd);
  shape.quadraticCurveTo(
    hw + bevelRadius,
    -hd,
    hw + bevelRadius,
    -hd + bevelRadius,
  );
  shape.lineTo(hw + bevelRadius, hd);
  shape.quadraticCurveTo(
    hw + bevelRadius,
    hd + bevelRadius,
    hw,
    hd + bevelRadius,
  );
  shape.lineTo(-hw, hd + bevelRadius);
  shape.quadraticCurveTo(
    -hw - bevelRadius,
    hd + bevelRadius,
    -hw - bevelRadius,
    hd,
  );
  shape.lineTo(-hw - bevelRadius, -hd + bevelRadius);
  shape.quadraticCurveTo(-hw - bevelRadius, -hd, -hw, -hd);

  geo = new THREE.ExtrudeGeometry(shape, {
    depth: height,
    bevelEnabled: true,
    bevelThickness: bevelRadius,
    bevelSize: bevelRadius,
    bevelOffset: 0,
    bevelSegments: 2,
  });

  geo.rotateX(-Math.PI / 2);
  geo.translate(0, height / 2, 0);
  geo.computeVertexNormals();

  _roundedBoxCache.set(key, geo);
  return geo;
}
