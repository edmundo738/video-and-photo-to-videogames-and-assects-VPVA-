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

export interface IngestionPhotoExif {
  make: string | null;
  model: string | null;
  focal_length_mm: number | null;
  focal_length_35mm: number | null;
  f_number: number | null;
  exposure_time_s: number | null;
  iso: number | null;
  orientation: number | null;
  datetime_original: string | null;
}

export interface IngestionPhotoEntry {
  file: string;
  bytes: number;
  width: number;
  height: number;
  laplacian_var: number;
  mean_luma: number;
  std_luma: number;
  exif: IngestionPhotoExif;
}

export interface IngestionVideoEntry {
  file: string;
  bytes: number;
  extracted_keyframes: number;
  width: number;
  height: number;
  fps: number;
  frame_count: number;
  duration_sec: number | null;
  sampled_laplacian_median: number | null;
  sampled_laplacian_min: number | null;
  sampled_laplacian_max: number | null;
}

export interface ZoneMeasurementItem {
  id: string;
  label: string;
  unit: 'm';
  value: number | null;
}

export interface IngestionZoneSummary {
  title: string;
  environment: 'indoor' | 'outdoor';
  camera_models: string[];
  focal_lengths_mm: number[];
  sharpness_laplacian: {
    min: number | null;
    median: number | null;
    max: number | null;
  };
  measurements: {
    status: string;
    defined: number;
    pending: number;
    items: ZoneMeasurementItem[];
  };
  reconstruction_photos: IngestionPhotoEntry[];
  reference_photos: IngestionPhotoEntry[];
  videos: IngestionVideoEntry[];
}

export interface IngestionSummary {
  schemaVersion: '0.1.0';
  dataset_id: string;
  capture_date: string;
  unit: 'meters';
  totals: {
    zones: number;
    reconstruction_photos: number;
    reference_photos: number;
    videos: number;
    measurements_defined: number;
    measurements_pending: number;
  };
  zones: Record<string, IngestionZoneSummary>;
}
