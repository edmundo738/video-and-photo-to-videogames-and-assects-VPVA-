import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import {
  CANONICAL_COORDINATE_SYSTEM,
  colmapToWorld,
  createIdentityTransform,
  distanceMeters,
  validateCaptureManifest,
  validateSceneDocument,
  worldToColmap,
  type CaptureManifest,
  type SceneDocument,
} from '../src/index.js';

describe('@vpva/core coordinates', () => {
  it('converts COLMAP coordinates to VPVA canonical space and back', () => {
    const colmapPoint = [1.5, -2.0, 4.25] as const;
    const worldPoint = colmapToWorld(colmapPoint);
    expect(worldPoint).toEqual([1.5, 2.0, -4.25]);
    expect(worldToColmap(worldPoint)).toEqual(colmapPoint);
  });

  it('computes Euclidean distance in meters', () => {
    expect(distanceMeters([0, 0, 0], [3, 4, 0])).toBeCloseTo(5.0, 6);
  });
});

describe('@vpva/core validation', () => {
  const baseScene = (): SceneDocument => ({
    schemaVersion: '0.1.0',
    id: 'scene-casa-01-test',
    name: 'Casa 01 Baseline',
    unit: 'meters',
    coordinateSystem: {
      handedness: CANONICAL_COORDINATE_SYSTEM.handedness,
      up: CANONICAL_COORDINATE_SYSTEM.up,
      right: CANONICAL_COORDINATE_SYSTEM.right,
      forward: CANONICAL_COORDINATE_SYSTEM.forward,
    },
    zones: ['01-quintal-jardim-e-laje'],
    entities: [
      {
        id: 'slab-01',
        name: 'Laje de Betão',
        zoneId: '01-quintal-jardim-e-laje',
        semanticClass: 'floor',
        transform: createIdentityTransform(),
        material: { name: 'concrete_rough', roughness: 0.9, metalness: 0.0 },
        visual: { kind: 'mesh', assetRef: 'meshes/slab-01.glb', triangleCount: 120 },
        collision: { kind: 'box', halfExtentsMeters: [2.0, 0.05, 2.0], isStatic: true },
        sourceRefs: ['captures/casa-01/01-quintal-jardim-e-laje/photos/IMG_20261216_155837.jpg'],
        reconstructionMethod: 'manual',
        evidenceType: 'observed',
        confidence: 0.95,
        validationStatus: 'unverified',
      },
    ],
    createdAt: '2026-12-16T00:00:00.000Z',
    updatedAt: '2026-12-16T00:00:00.000Z',
  });

  it('accepts a valid SceneDocument', () => {
    const res = validateSceneDocument(baseScene());
    expect(res.valid).toBe(true);
    expect(res.issues).toHaveLength(0);
  });

  it('rejects observed entities without sourceRefs or invalid confidence/scale', () => {
    const scene = baseScene();
    scene.entities[0]!.sourceRefs = [];
    scene.entities[0]!.confidence = 1.4;
    scene.entities[0]!.transform.scale = [1, 0, 1];
    const res = validateSceneDocument(scene);
    expect(res.valid).toBe(false);
    expect(res.issues.length).toBeGreaterThanOrEqual(3);
  });

  it('validates the real captures/casa-01/manifest.json on disk', () => {
    const manifestPath = resolve(import.meta.dirname, '../../../captures/casa-01/manifest.json');
    const manifest = JSON.parse(readFileSync(manifestPath, 'utf-8')) as CaptureManifest;
    const res = validateCaptureManifest(manifest);
    expect(res.valid).toBe(true);
    expect(manifest.summary.kept_photos).toBe(294);
    expect(manifest.summary.total_videos).toBe(10);
  });
});
