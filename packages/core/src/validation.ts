import { isFiniteQuat, isFiniteVec3 } from './coordinates.js';
import type { CaptureManifest, ReconstructedEntity, SceneDocument } from './schema.js';

export interface ValidationIssue {
  path: string;
  message: string;
}

export interface ValidationResult {
  valid: boolean;
  issues: ValidationIssue[];
}

/** Validates a single reconstructed entity against VPVA spatial & provenance invariants. */
export function validateEntity(entity: ReconstructedEntity, indexPrefix = 'entity'): ValidationIssue[] {
  const issues: ValidationIssue[] = [];

  if (!entity.id.trim()) {
    issues.push({ path: `${indexPrefix}.id`, message: 'Entity id must not be empty.' });
  }
  if (!entity.zoneId.trim()) {
    issues.push({ path: `${indexPrefix}.zoneId`, message: 'Entity zoneId must not be empty.' });
  }
  if (!isFiniteVec3(entity.transform.position)) {
    issues.push({ path: `${indexPrefix}.transform.position`, message: 'Position must contain finite numbers.' });
  }
  if (!isFiniteQuat(entity.transform.rotation)) {
    issues.push({ path: `${indexPrefix}.transform.rotation`, message: 'Rotation quaternion must contain finite numbers.' });
  }
  if (
    !isFiniteVec3(entity.transform.scale) ||
    entity.transform.scale[0] <= 0 ||
    entity.transform.scale[1] <= 0 ||
    entity.transform.scale[2] <= 0
  ) {
    issues.push({ path: `${indexPrefix}.transform.scale`, message: 'Scale components must be finite and > 0.' });
  }
  if (!Number.isFinite(entity.confidence) || entity.confidence < 0 || entity.confidence > 1) {
    issues.push({ path: `${indexPrefix}.confidence`, message: 'Confidence must be within [0, 1].' });
  }
  if (entity.evidenceType === 'observed' && entity.sourceRefs.length === 0) {
    issues.push({
      path: `${indexPrefix}.sourceRefs`,
      message: 'Observed entities must reference at least one source capture artifact.',
    });
  }
  if (entity.visual.kind === 'gaussian_splat' && entity.collision.kind === 'trimesh' && !entity.collision.assetRef) {
    issues.push({
      path: `${indexPrefix}.collision.assetRef`,
      message: 'Trimesh collision representation must specify its own collision assetRef.',
    });
  }

  return issues;
}

/** Validates a full SceneDocument against canonical units and entity invariants. */
export function validateSceneDocument(doc: SceneDocument): ValidationResult {
  const issues: ValidationIssue[] = [];

  if (doc.unit !== 'meters') {
    issues.push({ path: 'unit', message: 'Canonical unit must be meters.' });
  }
  if (
    doc.coordinateSystem.handedness !== 'right-handed' ||
    doc.coordinateSystem.up !== '+Y' ||
    doc.coordinateSystem.right !== '+X' ||
    doc.coordinateSystem.forward !== '-Z'
  ) {
    issues.push({ path: 'coordinateSystem', message: 'Coordinate system must match VPVA canonical convention.' });
  }

  const seenIds = new Set<string>();
  doc.entities.forEach((entity, idx) => {
    if (seenIds.has(entity.id)) {
      issues.push({ path: `entities[${idx}].id`, message: `Duplicate entity id: ${entity.id}` });
    }
    seenIds.add(entity.id);
    issues.push(...validateEntity(entity, `entities[${idx}]`));
  });

  return { valid: issues.length === 0, issues };
}

/** Validates structural integrity and reference isolation of a CaptureManifest. */
export function validateCaptureManifest(manifest: CaptureManifest): ValidationResult {
  const issues: ValidationIssue[] = [];

  if (manifest.unit !== 'meters') {
    issues.push({ path: 'unit', message: 'Manifest unit must be meters.' });
  }

  let totalRecon = 0;
  let totalRef = 0;
  let totalVideos = 0;

  for (const [zoneId, zone] of Object.entries(manifest.zones)) {
    if (zone.reconstruction_photos.length !== zone.reconstruction_photos_count) {
      issues.push({
        path: `zones.${zoneId}.reconstruction_photos_count`,
        message: 'Mismatch between reconstruction_photos_count and list length.',
      });
    }
    if (zone.reference_photos.length !== zone.reference_photos_count) {
      issues.push({
        path: `zones.${zoneId}.reference_photos_count`,
        message: 'Mismatch between reference_photos_count and list length.',
      });
    }
    if (zone.videos.length !== zone.videos_count) {
      issues.push({
        path: `zones.${zoneId}.videos_count`,
        message: 'Mismatch between videos_count and list length.',
      });
    }

    const reconFiles = new Set(zone.reconstruction_photos.map((p) => p.file.split('/').pop()));
    for (const ref of zone.reference_photos) {
      const base = ref.file.split('/').pop();
      if (base && reconFiles.has(base)) {
        issues.push({
          path: `zones.${zoneId}.reference_photos`,
          message: `Reference file ${base} must not overlap reconstruction_photos.`,
        });
      }
    }

    totalRecon += zone.reconstruction_photos.length;
    totalRef += zone.reference_photos.length;
    totalVideos += zone.videos.length;
  }

  if (totalRecon + totalRef !== manifest.summary.kept_photos) {
    issues.push({
      path: 'summary.kept_photos',
      message: `kept_photos (${manifest.summary.kept_photos}) does not equal recon + ref (${totalRecon + totalRef}).`,
    });
  }
  if (totalVideos !== manifest.summary.total_videos) {
    issues.push({
      path: 'summary.total_videos',
      message: `total_videos (${manifest.summary.total_videos}) does not equal zone video sum (${totalVideos}).`,
    });
  }

  return { valid: issues.length === 0, issues };
}
