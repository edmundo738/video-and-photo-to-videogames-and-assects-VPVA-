import { validateSceneDocument, type SceneDocument } from '@vpva/core';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import {
  AmbientLight,
  AxesHelper,
  Color,
  DirectionalLight,
  GridHelper,
  Group,
  PerspectiveCamera,
  Raycaster,
  Scene,
  Vector2,
  WebGPURenderer,
  type Mesh,
  type Object3D,
} from 'three/webgpu';
import { buildSceneFromDocument, type BuiltSceneGroups } from './sceneBuilder.js';
import type {
  ActiveBackend,
  CameraPresetId,
  LayerVisibility,
  RendererBackendPreference,
  ViewportOptions,
  ViewportStats,
} from './types.js';

const CAMERA_PRESETS: Record<
  CameraPresetId,
  { position: [number, number, number]; target: [number, number, number] }
> = {
  perspective: { position: [7.5, 5.2, 8.5], target: [0, 0.8, 0] },
  'top-plan': { position: [0, 14.0, 0.01], target: [0, 0, 0] },
  'front-elevation': { position: [0, 2.2, 11.5], target: [0, 1.0, 0] },
  'calibration-focus': { position: [2.4, 1.8, 2.6], target: [0, 0.5, 0] },
};

/** Interactive 3D laboratory viewport powered by Three.js WebGPURenderer with WebGL 2 fallback. */
export class VpvaViewport {
  private readonly container: HTMLElement;
  private readonly scene = new Scene();
  private readonly camera: PerspectiveCamera;
  private readonly helpersGroup = new Group();
  private readonly raycaster = new Raycaster();
  private readonly pointerNdc = new Vector2();

  private renderer: WebGPURenderer | null = null;
  private controls: OrbitControls | null = null;
  private builtGroups: BuiltSceneGroups | null = null;
  private resizeObserver: ResizeObserver | null = null;
  private rafId: number | null = null;
  private disposed = false;

  private activeBackend: ActiveBackend = 'webgl2';
  private sceneDocument: SceneDocument;
  private selectedEntityId: string | null = null;
  private layers: LayerVisibility = {
    grid: true,
    axes: true,
    visual: true,
    collision: true,
  };

  private frameCounter = 0;
  private lastStatsTime = performance.now();
  private lastFrameTime = performance.now();

  private readonly onStats?: (stats: ViewportStats) => void;
  private readonly onSelectEntity?: (entityId: string | null) => void;
  private readonly onBackendReady?: (backend: ActiveBackend) => void;
  private readonly onError?: (error: Error) => void;

  constructor(private readonly options: ViewportOptions) {
    this.container = options.container;
    this.sceneDocument = options.sceneDocument;
    this.onStats = options.onStats;
    this.onSelectEntity = options.onSelectEntity;
    this.onBackendReady = options.onBackendReady;
    this.onError = options.onError;

    this.scene.background = new Color('#0b0f14');

    const width = Math.max(this.container.clientWidth, 320);
    const height = Math.max(this.container.clientHeight, 240);
    this.camera = new PerspectiveCamera(50, width / height, 0.05, 150);
    this.camera.position.set(...CAMERA_PRESETS.perspective.position);

    this.setupLightsAndHelpers();
    this.loadSceneDocument(this.sceneDocument);
  }

  private setupLightsAndHelpers(): void {
    const ambient = new AmbientLight(0xdbeafe, 0.75);
    const keyLight = new DirectionalLight(0xffffff, 1.85);
    keyLight.position.set(8, 14, 10);
    const fillLight = new DirectionalLight(0x93c5fd, 0.55);
    fillLight.position.set(-7, 6, -8);

    this.scene.add(ambient, keyLight, fillLight);

    const majorGrid = new GridHelper(24, 24, 0x38bdf8, 0x1e293b);
    majorGrid.name = 'vpva_grid_1m';
    const axes = new AxesHelper(1.5);
    axes.name = 'vpva_axes_1_5m';
    axes.position.set(0, 0.005, 0);

    this.helpersGroup.add(majorGrid, axes);
    this.scene.add(this.helpersGroup);
  }

  /** Initializes WebGPURenderer (or falls back cleanly to WebGL 2) and starts the render loop. */
  async init(preference: RendererBackendPreference = this.options.backendPreference ?? 'auto'): Promise<ActiveBackend> {
    if (this.disposed) {
      return this.activeBackend;
    }

    const gpuAvailable = typeof navigator !== 'undefined' && 'gpu' in navigator;
    const forceWebGL = preference === 'webgl2' || (preference === 'auto' && !gpuAvailable);

    const renderer = await this.createAndInitRenderer(forceWebGL);
    if (this.disposed) {
      renderer.dispose();
      return this.activeBackend;
    }

    this.renderer = renderer;
    const width = Math.max(this.container.clientWidth, 320);
    const height = Math.max(this.container.clientHeight, 240);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height, false);
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    renderer.domElement.style.display = 'block';
    renderer.domElement.dataset.testid = 'vpva-viewport-canvas';

    this.container.innerHTML = '';
    this.container.appendChild(renderer.domElement);

    this.controls = new OrbitControls(this.camera, renderer.domElement);
    this.controls.enableDamping = true;
    this.controls.dampingFactor = 0.08;
    this.controls.target.set(...CAMERA_PRESETS.perspective.target);
    this.controls.update();

    renderer.domElement.addEventListener('pointerdown', this.handlePointerDown);

    this.resizeObserver = new ResizeObserver(() => this.handleResize());
    this.resizeObserver.observe(this.container);

    this.onBackendReady?.(this.activeBackend);
    this.startLoop();
    return this.activeBackend;
  }

  private async createAndInitRenderer(forceWebGL: boolean): Promise<WebGPURenderer> {
    try {
      const candidate = new WebGPURenderer({
        antialias: true,
        forceWebGL,
      });
      await candidate.init();
      const backendObj = (candidate as unknown as { backend?: { isWebGPUBackend?: boolean } }).backend;
      this.activeBackend = !forceWebGL && backendObj?.isWebGPUBackend ? 'webgpu' : 'webgl2';
      return candidate;
    } catch (err) {
      if (!forceWebGL) {
        const fallback = new WebGPURenderer({ antialias: true, forceWebGL: true });
        await fallback.init();
        this.activeBackend = 'webgl2';
        return fallback;
      }
      const error = err instanceof Error ? err : new Error(String(err));
      this.onError?.(error);
      throw error;
    }
  }

  /** Replaces the active SceneDocument after validating canonical invariants. */
  loadSceneDocument(doc: SceneDocument): void {
    const validation = validateSceneDocument(doc);
    if (!validation.valid) {
      const msg = validation.issues.map((i) => `${i.path}: ${i.message}`).join('; ');
      throw new Error(`Invalid SceneDocument: ${msg}`);
    }

    if (this.builtGroups) {
      this.scene.remove(this.builtGroups.visualGroup);
      this.scene.remove(this.builtGroups.collisionGroup);
      disposeObjectTree(this.builtGroups.visualGroup);
      disposeObjectTree(this.builtGroups.collisionGroup);
    }

    this.sceneDocument = doc;
    this.builtGroups = buildSceneFromDocument(doc);
    this.scene.add(this.builtGroups.visualGroup);
    this.scene.add(this.builtGroups.collisionGroup);
    this.applyLayerVisibility();
  }

  setCameraPreset(preset: CameraPresetId): void {
    const cfg = CAMERA_PRESETS[preset];
    this.camera.position.set(...cfg.position);
    if (this.controls) {
      this.controls.target.set(...cfg.target);
      this.controls.update();
    } else {
      this.camera.lookAt(...cfg.target);
    }
  }

  setLayerVisibility(partial: Partial<LayerVisibility>): void {
    this.layers = { ...this.layers, ...partial };
    this.applyLayerVisibility();
  }

  selectEntity(entityId: string | null): void {
    this.selectedEntityId = entityId;
    if (!this.builtGroups) return;
    for (const [id, mesh] of this.builtGroups.entityMeshMap.entries()) {
      const mat = mesh.material as { emissive?: Color };
      if (mat.emissive) {
        mat.emissive.setHex(id === entityId ? 0x1d4ed8 : 0x000000);
      }
    }
  }

  /** Deterministic state snapshot for automated QA and Playwright verification. */
  getDebugState() {
    return {
      backend: this.activeBackend,
      cameraPosition: this.camera.position.toArray(),
      target: this.controls ? this.controls.target.toArray() : [0, 0, 0],
      layers: { ...this.layers },
      selectedEntityId: this.selectedEntityId,
      entityCount: this.sceneDocument.entities.length,
      collisionCount: this.builtGroups?.collisionCount ?? 0,
    };
  }

  private applyLayerVisibility(): void {
    const gridObj = this.helpersGroup.getObjectByName('vpva_grid_1m');
    const axesObj = this.helpersGroup.getObjectByName('vpva_axes_1_5m');
    if (gridObj) gridObj.visible = this.layers.grid;
    if (axesObj) axesObj.visible = this.layers.axes;
    if (this.builtGroups) {
      this.builtGroups.visualGroup.visible = this.layers.visual;
      this.builtGroups.collisionGroup.visible = this.layers.collision;
    }
  }

  private handleResize(): void {
    if (!this.renderer || this.disposed) return;
    const width = Math.max(this.container.clientWidth, 1);
    const height = Math.max(this.container.clientHeight, 1);
    this.camera.aspect = width / height;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(width, height, false);
  }

  private readonly handlePointerDown = (event: PointerEvent): void => {
    if (!this.renderer || !this.builtGroups) return;
    const rect = this.renderer.domElement.getBoundingClientRect();
    this.pointerNdc.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
    this.pointerNdc.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;

    this.raycaster.setFromCamera(this.pointerNdc, this.camera);
    const hits = this.raycaster.intersectObjects(this.builtGroups.selectableMeshes, false);
    const hitId = (hits[0]?.object as Mesh | undefined)?.userData?.entityId as string | undefined;
    if (hitId) {
      this.selectEntity(hitId);
      this.onSelectEntity?.(hitId);
    }
  };

  private startLoop(): void {
    const tick = (now: number) => {
      if (this.disposed || !this.renderer) return;
      this.rafId = requestAnimationFrame(tick);

      const frameTimeMs = Math.max(0.1, now - this.lastFrameTime);
      this.lastFrameTime = now;
      this.controls?.update();
      this.renderer.render(this.scene, this.camera);

      this.frameCounter++;
      const elapsed = now - this.lastStatsTime;
      if (elapsed >= 400) {
        const fps = Math.round((this.frameCounter * 1000) / elapsed);
        const info = this.renderer.info.render;
        this.onStats?.({
          backend: this.activeBackend,
          fps,
          frameTimeMs: Number(frameTimeMs.toFixed(1)),
          drawCalls: info.calls,
          triangles: info.triangles,
          entityCount: this.sceneDocument.entities.length,
          collisionCount: this.builtGroups?.collisionCount ?? 0,
        });
        this.frameCounter = 0;
        this.lastStatsTime = now;
      }
    };
    this.rafId = requestAnimationFrame(tick);
  }

  dispose(): void {
    this.disposed = true;
    if (this.rafId !== null) {
      cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
    this.resizeObserver?.disconnect();
    this.controls?.dispose();
    if (this.renderer) {
      this.renderer.domElement.removeEventListener('pointerdown', this.handlePointerDown);
      this.renderer.dispose();
      this.renderer = null;
    }
    if (this.builtGroups) {
      disposeObjectTree(this.builtGroups.visualGroup);
      disposeObjectTree(this.builtGroups.collisionGroup);
      this.builtGroups = null;
    }
  }
}

function disposeObjectTree(root: Object3D): void {
  root.traverse((obj) => {
    const mesh = obj as { geometry?: { dispose: () => void }; material?: { dispose: () => void } | Array<{ dispose: () => void }> };
    mesh.geometry?.dispose();
    if (Array.isArray(mesh.material)) {
      mesh.material.forEach((m) => m.dispose());
    } else {
      mesh.material?.dispose();
    }
  });
}
