import type { SceneDocument } from '@vpva/core';

export type RendererBackendPreference = 'auto' | 'webgpu' | 'webgl2';
export type ActiveBackend = 'webgpu' | 'webgl2';
export type CameraPresetId = 'perspective' | 'top-plan' | 'front-elevation' | 'calibration-focus';

export interface LayerVisibility {
  grid: boolean;
  axes: boolean;
  visual: boolean;
  collision: boolean;
}

export interface ViewportStats {
  backend: ActiveBackend;
  fps: number;
  frameTimeMs: number;
  drawCalls: number;
  triangles: number;
  entityCount: number;
  collisionCount: number;
}

export interface ViewportOptions {
  container: HTMLElement;
  sceneDocument: SceneDocument;
  backendPreference?: RendererBackendPreference;
  onStats?: (stats: ViewportStats) => void;
  onSelectEntity?: (entityId: string | null) => void;
  onBackendReady?: (backend: ActiveBackend) => void;
  onError?: (error: Error) => void;
}
