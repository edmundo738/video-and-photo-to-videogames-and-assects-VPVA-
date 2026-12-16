/**
 * Canonical VPVA coordinate system & unit definitions.
 *
 * Convention (matches Three.js and glTF 2.0):
 * - Unit: 1.0 world unit = 1.0 meter
 * - Handedness: right-handed
 * - Axes: +X right, +Y up, -Z forward
 */
export const CANONICAL_COORDINATE_SYSTEM = {
  unit: 'meters',
  handedness: 'right-handed',
  up: '+Y',
  right: '+X',
  forward: '-Z',
} as const;

export type Vec3 = readonly [number, number, number];
export type Quat = readonly [number, number, number, number];

export interface Transform3D {
  position: Vec3;
  rotation: Quat;
  scale: Vec3;
}

/** Creates an identity transform in canonical meter coordinates. */
export function createIdentityTransform(): Transform3D {
  return {
    position: [0, 0, 0],
    rotation: [0, 0, 0, 1],
    scale: [1, 1, 1],
  };
}

/** Returns true when all components of a Vec3 are finite numbers. */
export function isFiniteVec3(v: Vec3): boolean {
  return Number.isFinite(v[0]) && Number.isFinite(v[1]) && Number.isFinite(v[2]);
}

/** Returns true when all components of a Quat are finite numbers. */
export function isFiniteQuat(q: Quat): boolean {
  return (
    Number.isFinite(q[0]) &&
    Number.isFinite(q[1]) &&
    Number.isFinite(q[2]) &&
    Number.isFinite(q[3])
  );
}

/** Computes Euclidean distance in meters between two points in canonical space. */
export function distanceMeters(a: Vec3, b: Vec3): number {
  const dx = a[0] - b[0];
  const dy = a[1] - b[1];
  const dz = a[2] - b[2];
  return Math.hypot(dx, dy, dz);
}

/**
 * Converts a point from COLMAP camera/world convention (+X right, +Y down, +Z forward)
 * into canonical VPVA world space (+X right, +Y up, -Z forward).
 * Both coordinate frames are right-handed (180-degree rotation around X).
 */
export function colmapToWorld(point: Vec3): Vec3 {
  return [point[0], -point[1], -point[2]];
}

/**
 * Converts a point from canonical VPVA world space (+X right, +Y up, -Z forward)
 * back into COLMAP convention (+X right, +Y down, +Z forward).
 */
export function worldToColmap(point: Vec3): Vec3 {
  return [point[0], -point[1], -point[2]];
}
