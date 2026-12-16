import type { Transform3D } from './coordinates.js';

export type EvidenceType = 'observed' | 'estimated' | 'generated';
export type ValidationStatus = 'unverified' | 'verified' | 'failed' | 'blocked';
export type ReconstructionMethod =
  | 'manual'
  | 'colmap_sfm'
  | 'colmap_mvs'
  | 'open3d_mesh'
  | 'nerfstudio_splat'
  | 'synthetic_fixture';

export type SemanticClass =
  | 'wall'
  | 'floor'
  | 'ceiling'
  | 'door'
  | 'window'
  | 'pillar'
  | 'furniture'
  | 'vegetation'
  | 'equipment'
  | 'zone_marker'
  | 'unknown';

export interface MaterialInfo {
  name: string;
  baseColorHex?: string;
  roughness?: number;
  metalness?: number;
  textureRef?: string;
}

/** Visual representation optimized for rendering fidelity (separate from collision). */
export interface VisualRepresentation {
  kind: 'mesh' | 'gaussian_splat' | 'nerf' | 'point_cloud' | 'primitive';
  assetRef?: string;
  pointCount?: number;
  triangleCount?: number;
}

/** Geometric collision representation optimized for physics & measurement. */
export interface CollisionRepresentation {
  kind: 'box' | 'plane' | 'convex_hull' | 'trimesh' | 'none';
  assetRef?: string;
  halfExtentsMeters?: readonly [number, number, number];
  isStatic: boolean;
}

export interface ReconstructedEntity {
  id: string;
  name: string;
  zoneId: string;
  semanticClass: SemanticClass;
  transform: Transform3D;
  material: MaterialInfo;
  visual: VisualRepresentation;
  collision: CollisionRepresentation;
  sourceRefs: string[];
  reconstructionMethod: ReconstructionMethod;
  evidenceType: EvidenceType;
  confidence: number;
  validationStatus: ValidationStatus;
}

export interface SceneDocument {
  schemaVersion: '0.1.0';
  id: string;
  name: string;
  unit: 'meters';
  coordinateSystem: {
    handedness: 'right-handed';
    up: '+Y';
    right: '+X';
    forward: '-Z';
  };
  zones: string[];
  entities: ReconstructedEntity[];
  createdAt: string;
  updatedAt: string;
}

export interface CaptureMediaEntry {
  file: string;
  bytes: number;
  grad?: number;
  std?: number;
  mean?: number;
  mib?: number;
  duration_sec?: number | null;
  lfs?: boolean;
}

export interface CaptureZoneManifest {
  title: string;
  environment: 'indoor' | 'outdoor';
  description: string;
  reconstruction_photos_count: number;
  reference_photos_count: number;
  videos_count: number;
  reconstruction_photos: CaptureMediaEntry[];
  reference_photos: CaptureMediaEntry[];
  videos: CaptureMediaEntry[];
}

export interface CaptureManifest {
  dataset_id: string;
  capture_date: string;
  resolution: string;
  unit: 'meters';
  summary: {
    total_raw_photos: number;
    kept_photos: number;
    discarded_photos: number;
    total_videos: number;
  };
  zones: Record<string, CaptureZoneManifest>;
}
