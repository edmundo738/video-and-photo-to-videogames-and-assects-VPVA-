import type { ReconstructedEntity, SceneDocument } from '@vpva/core';
import {
  BoxGeometry,
  Color,
  EdgesGeometry,
  Group,
  LineBasicMaterial,
  LineSegments,
  Mesh,
  MeshStandardNodeMaterial,
  PlaneGeometry,
  TSL,
} from 'three/webgpu';

const { float, floor, mod, positionWorld, mix, vec3 } = TSL;

export interface BuiltSceneGroups {
  visualGroup: Group;
  collisionGroup: Group;
  selectableMeshes: Mesh[];
  entityMeshMap: Map<string, Mesh>;
  collisionCount: number;
}

/** Creates a TSL procedural metric floor shader (1m and 0.25m subdivisions) compatible with WebGPU and WebGL2. */
export function createMetricFloorMaterial(): MeshStandardNodeMaterial {
  const mat = new MeshStandardNodeMaterial({
    roughness: 0.92,
    metalness: 0.05,
  });

  const px = positionWorld.x;
  const pz = positionWorld.z;
  const cell1m = mod(floor(px).add(floor(pz)), float(2.0));
  const darkTile = vec3(0.085, 0.102, 0.125);
  const lightTile = vec3(0.11, 0.132, 0.16);
  mat.colorNode = mix(darkTile, lightTile, cell1m);

  return mat;
}

function createVisualMesh(entity: ReconstructedEntity): Mesh {
  const hx = entity.collision.halfExtentsMeters?.[0] ?? 0.5;
  const hy = entity.collision.halfExtentsMeters?.[1] ?? 0.5;
  const hz = entity.collision.halfExtentsMeters?.[2] ?? 0.5;

  const geometry = new BoxGeometry(hx * 2, hy * 2, hz * 2);
  const baseHex = entity.material.baseColorHex ?? '#64748b';
  const material = new MeshStandardNodeMaterial({
    color: new Color(baseHex),
    roughness: entity.material.roughness ?? 0.7,
    metalness: entity.material.metalness ?? 0.1,
    transparent: entity.semanticClass === 'zone_marker',
    opacity: entity.semanticClass === 'zone_marker' ? 0.35 : 1.0,
  });

  const mesh = new Mesh(geometry, material);
  mesh.name = `visual:${entity.id}`;
  mesh.userData.entityId = entity.id;
  mesh.position.set(...entity.transform.position);
  mesh.quaternion.set(...entity.transform.rotation);
  mesh.scale.set(...entity.transform.scale);
  mesh.castShadow = entity.semanticClass !== 'zone_marker';
  mesh.receiveShadow = true;
  return mesh;
}

function createCollisionWireframe(entity: ReconstructedEntity): LineSegments | null {
  if (entity.collision.kind === 'none') {
    return null;
  }
  const hx = entity.collision.halfExtentsMeters?.[0] ?? 0.5;
  const hy = entity.collision.halfExtentsMeters?.[1] ?? 0.5;
  const hz = entity.collision.halfExtentsMeters?.[2] ?? 0.5;

  // Slightly inflate collision wireframe by 4mm so it renders cleanly over solid surfaces without z-fighting
  const box = new BoxGeometry(hx * 2 + 0.008, hy * 2 + 0.008, hz * 2 + 0.008);
  const edges = new EdgesGeometry(box);
  box.dispose();

  const wireMat = new LineBasicMaterial({
    color: entity.collision.isStatic ? 0x22d3ee : 0xf59e0b,
  });
  const lines = new LineSegments(edges, wireMat);
  lines.name = `collision:${entity.id}`;
  lines.position.set(...entity.transform.position);
  lines.quaternion.set(...entity.transform.rotation);
  lines.scale.set(...entity.transform.scale);
  return lines;
}

/** Builds separated Visual and Collision Three.js scene groups from a canonical SceneDocument. */
export function buildSceneFromDocument(doc: SceneDocument): BuiltSceneGroups {
  const visualGroup = new Group();
  visualGroup.name = 'VPVA_VisualGroup';

  const collisionGroup = new Group();
  collisionGroup.name = 'VPVA_CollisionGroup';

  const selectableMeshes: Mesh[] = [];
  const entityMeshMap = new Map<string, Mesh>();
  let collisionCount = 0;

  // Metric calibration ground plane (24m x 24m)
  const floorGeo = new PlaneGeometry(24, 24);
  floorGeo.rotateX(-Math.PI / 2);
  const floorMesh = new Mesh(floorGeo, createMetricFloorMaterial());
  floorMesh.name = 'vpva_metric_floor';
  floorMesh.position.y = -0.002;
  floorMesh.receiveShadow = true;
  visualGroup.add(floorMesh);

  for (const entity of doc.entities) {
    const mesh = createVisualMesh(entity);
    visualGroup.add(mesh);
    selectableMeshes.push(mesh);
    entityMeshMap.set(entity.id, mesh);

    const colWire = createCollisionWireframe(entity);
    if (colWire) {
      collisionGroup.add(colWire);
      collisionCount++;
    }
  }

  return {
    visualGroup,
    collisionGroup,
    selectableMeshes,
    entityMeshMap,
    collisionCount,
  };
}
