import type { CaptureManifest, IngestionSummary } from '@vpva/core';
import {
  VpvaViewport,
  type ActiveBackend,
  type CameraPresetId,
  type LayerVisibility,
  type RendererBackendPreference,
  type ViewportStats,
} from '@vpva/renderer';
import { useEffect, useMemo, useRef, useState } from 'react';
import { DEFAULT_LAB_SCENE } from './data/defaultScene.js';

declare global {
  interface Window {
    __VPVA_VIEWPORT__?: VpvaViewport;
  }
}

function getInitialBackendPref(): RendererBackendPreference {
  const param = new URLSearchParams(window.location.search).get('backend');
  if (param === 'webgl2' || param === 'webgpu') {
    return param;
  }
  return 'auto';
}

export function App() {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const viewportRef = useRef<VpvaViewport | null>(null);

  const [backendPref, setBackendPref] = useState<RendererBackendPreference>(getInitialBackendPref);
  const [activeBackend, setActiveBackend] = useState<ActiveBackend>('webgl2');
  const [stats, setStats] = useState<ViewportStats | null>(null);
  const [initError, setInitError] = useState<string | null>(null);
  const [leftTab, setLeftTab] = useState<'entities' | 'dataset'>('entities');
  const [selectedEntityId, setSelectedEntityId] = useState<string | null>(
    DEFAULT_LAB_SCENE.entities[0]?.id ?? null,
  );
  const [manifest, setManifest] = useState<CaptureManifest | null>(null);
  const [ingestion, setIngestion] = useState<IngestionSummary | null>(null);
  const [selectedZoneId, setSelectedZoneId] = useState<string>('01-quintal-jardim-e-laje');
  const [galleryMode, setGalleryMode] = useState<'recon' | 'reference'>('recon');
  const [activePreset, setActivePreset] = useState<CameraPresetId>('perspective');
  const [layers, setLayers] = useState<LayerVisibility>({
    grid: true,
    axes: true,
    visual: true,
    collision: true,
  });

  useEffect(() => {
    fetch('/captures/casa-01/manifest.json')
      .then((res) => (res.ok ? (res.json() as Promise<CaptureManifest>) : null))
      .then((data) => {
        if (data) setManifest(data);
      })
      .catch(() => {
        // Optional manifest fetch in offline unit mode
      });

    fetch('/captures/casa-01/ingestion-summary.json')
      .then((res) => (res.ok ? (res.json() as Promise<IngestionSummary>) : null))
      .then((data) => {
        if (data) setIngestion(data);
      })
      .catch(() => {
        // Optional ingestion summary fetch
      });
  }, []);

  useEffect(() => {
    const host = containerRef.current;
    if (!host) return;

    setInitError(null);
    const vp = new VpvaViewport({
      container: host,
      sceneDocument: DEFAULT_LAB_SCENE,
      backendPreference: backendPref,
      onStats: setStats,
      onSelectEntity: (id) => setSelectedEntityId(id),
      onBackendReady: setActiveBackend,
      onError: (err) => setInitError(err.message),
    });

    viewportRef.current = vp;
    window.__VPVA_VIEWPORT__ = vp;

    vp.init(backendPref)
      .then((backend) => {
        setActiveBackend(backend);
        if (selectedEntityId) {
          vp.selectEntity(selectedEntityId);
        }
      })
      .catch((err) => {
        setInitError(err instanceof Error ? err.message : String(err));
      });

    return () => {
      vp.dispose();
      if (window.__VPVA_VIEWPORT__ === vp) {
        delete window.__VPVA_VIEWPORT__;
      }
      viewportRef.current = null;
    };
  }, [backendPref]);

  const selectedEntity = useMemo(
    () => DEFAULT_LAB_SCENE.entities.find((e) => e.id === selectedEntityId) ?? null,
    [selectedEntityId],
  );

  const selectedZone = useMemo(
    () => (manifest ? manifest.zones[selectedZoneId] ?? null : null),
    [manifest, selectedZoneId],
  );

  const selectedZoneIngestion = useMemo(
    () => (ingestion ? ingestion.zones[selectedZoneId] ?? null : null),
    [ingestion, selectedZoneId],
  );

  const handleSelectEntity = (id: string) => {
    setSelectedEntityId(id);
    viewportRef.current?.selectEntity(id);
  };

  const handlePreset = (preset: CameraPresetId) => {
    setActivePreset(preset);
    viewportRef.current?.setCameraPreset(preset);
  };

  const toggleLayer = (key: keyof LayerVisibility) => {
    const next = { ...layers, [key]: !layers[key] };
    setLayers(next);
    viewportRef.current?.setLayerVisibility(next);
  };

  return (
    <div className="vpva-shell">
      <header className="vpva-topbar">
        <div className="vpva-brand">
          <span className="vpva-badge">VPVA</span>
          <span>M01 Laboratório 3D &amp; Inspecção Métrica</span>
        </div>

        <div className="vpva-telemetry">
          <span className={`vpva-pill ${activeBackend}`} data-testid="vpva-backend-pill">
            Backend: {activeBackend === 'webgpu' ? 'WebGPU' : 'WebGL 2'}
          </span>
          <label>
            Modo:{' '}
            <select
              className="vpva-select"
              data-testid="vpva-backend-select"
              value={backendPref}
              onChange={(e) => setBackendPref(e.target.value as RendererBackendPreference)}
            >
              <option value="auto">Auto (WebGPU → WebGL2)</option>
              <option value="webgl2">Forçar WebGL 2</option>
              <option value="webgpu">Preferir WebGPU</option>
            </select>
          </label>
          <span data-testid="vpva-fps-readout">
            {stats ? `${stats.fps} FPS (${stats.frameTimeMs} ms) · ${stats.drawCalls} calls · ${stats.triangles} tris` : 'A inicializar...'}
          </span>
        </div>
      </header>

      <main className="vpva-workspace">
        <aside className="vpva-panel">
          <div className="vpva-tabs">
            <button
              className={`vpva-tab ${leftTab === 'entities' ? 'active' : ''}`}
              onClick={() => setLeftTab('entities')}
            >
              Cena ({DEFAULT_LAB_SCENE.entities.length})
            </button>
            <button
              className={`vpva-tab ${leftTab === 'dataset' ? 'active' : ''}`}
              onClick={() => setLeftTab('dataset')}
            >
              Dataset casa-01
            </button>
          </div>

          <div className="vpva-scroll">
            {leftTab === 'entities' ? (
              DEFAULT_LAB_SCENE.entities.map((entity) => (
                <button
                  key={entity.id}
                  className={`vpva-item ${entity.id === selectedEntityId ? 'selected' : ''}`}
                  onClick={() => handleSelectEntity(entity.id)}
                >
                  <div className="vpva-item-title">{entity.name}</div>
                  <div className="vpva-item-meta">
                    <span>{entity.semanticClass}</span>
                    <span>
                      {entity.evidenceType} · {Math.round(entity.confidence * 100)}%
                    </span>
                  </div>
                </button>
              ))
            ) : manifest ? (
              Object.entries(manifest.zones).map(([zoneId, zone]) => (
                <button
                  key={zoneId}
                  className={`vpva-item ${zoneId === selectedZoneId ? 'selected' : ''}`}
                  onClick={() => setSelectedZoneId(zoneId)}
                >
                  <div className="vpva-item-title">{zone.title}</div>
                  <div className="vpva-item-meta">
                    <span>{zone.environment}</span>
                    <span>
                      {zone.reconstruction_photos_count} fotos · {zone.reference_photos_count} ref · {zone.videos_count} vid
                    </span>
                  </div>
                </button>
              ))
            ) : (
              <div style={{ fontSize: 12, color: '#94a3b8' }}>A carregar manifesto casa-01...</div>
            )}
          </div>
        </aside>

        <section className="vpva-viewport-wrap">
          <div ref={containerRef} className="vpva-canvas-host" />

          <div className="vpva-toolbar">
            <div className="vpva-toolgroup">
              {(
                [
                  ['perspective', 'Perspectiva'],
                  ['top-plan', 'Planta (Topo)'],
                  ['front-elevation', 'Alçado Frontal'],
                  ['calibration-focus', 'Cubo 1m'],
                ] as const
              ).map(([id, label]) => (
                <button
                  key={id}
                  data-testid={`preset-${id}`}
                  className={`vpva-btn ${activePreset === id ? 'active' : ''}`}
                  onClick={() => handlePreset(id)}
                >
                  {label}
                </button>
              ))}
            </div>

            <div className="vpva-toolgroup">
              {(
                [
                  ['grid', 'Grelha 1m'],
                  ['axes', 'Eixos XYZ'],
                  ['visual', 'Visual'],
                  ['collision', 'Colisão'],
                ] as const
              ).map(([key, label]) => (
                <button
                  key={key}
                  data-testid={`layer-${key}`}
                  className={`vpva-btn ${layers[key] ? 'active' : ''}`}
                  onClick={() => toggleLayer(key)}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>

          {initError && (
            <div
              style={{
                position: 'absolute',
                bottom: 12,
                left: 12,
                background: '#7f1d1d',
                border: '1px solid #ef4444',
                padding: '8px 12px',
                borderRadius: 6,
                fontSize: 12,
              }}
            >
              Erro no renderer: {initError}
            </div>
          )}
        </section>

        <aside className="vpva-panel right">
          <div className="vpva-tabs">
            <div className="vpva-tab active">Inspector Espacial &amp; Proveniência</div>
          </div>

          <div className="vpva-scroll">
            {leftTab === 'dataset' && selectedZone ? (
              <>
                <div className="vpva-section-title">Zona Selecionada</div>
                <div style={{ fontSize: 13, fontWeight: 600, marginBottom: 6 }}>{selectedZone.title}</div>
                <p style={{ fontSize: 12, color: '#cbd5e1', marginTop: 0 }}>{selectedZone.description}</p>
                <div className="vpva-kv">
                  <span>Ambiente</span>
                  <code>{selectedZone.environment}</code>
                </div>
                <div className="vpva-kv">
                  <span>Fotos Reconstrução</span>
                  <code>{selectedZone.reconstruction_photos_count}</code>
                </div>
                <div className="vpva-kv">
                  <span>Fotos Referência</span>
                  <code>{selectedZone.reference_photos_count}</code>
                </div>
                <div className="vpva-kv">
                  <span>Vídeos (Git LFS)</span>
                  <code>{selectedZone.videos_count}</code>
                </div>
                {selectedZoneIngestion && (
                  <>
                    <div className="vpva-section-title">Telemetria M02 (EXIF &amp; Nitidez)</div>
                    <div className="vpva-kv">
                      <span>Câmara</span>
                      <code>{selectedZoneIngestion.camera_models.join(', ') || 'N/D'}</code>
                    </div>
                    <div className="vpva-kv">
                      <span>Distância Focal</span>
                      <code>
                        {selectedZoneIngestion.focal_lengths_mm.length > 0
                          ? `${selectedZoneIngestion.focal_lengths_mm.join(', ')} mm`
                          : 'N/D'}
                      </code>
                    </div>
                    <div className="vpva-kv">
                      <span>Laplaciano (Mediana)</span>
                      <code>{selectedZoneIngestion.sharpness_laplacian.median ?? 'N/D'}</code>
                    </div>
                    {selectedZoneIngestion.videos.map((v) => (
                      <div key={v.file} className="vpva-kv">
                        <span>{v.file.split('/').pop()}</span>
                        <code>
                          {v.width}×{v.height} @ {v.fps}fps ({v.duration_sec}s)
                        </code>
                      </div>
                    ))}

                    <div className="vpva-section-title">
                      Medições Físicas ({selectedZoneIngestion.measurements.defined}/
                      {selectedZoneIngestion.measurements.defined + selectedZoneIngestion.measurements.pending})
                    </div>
                    {selectedZoneIngestion.measurements.items.map((m) => (
                      <div key={m.id} className="vpva-kv">
                        <span>{m.label}</span>
                        <code>{m.value !== null ? `${m.value} ${m.unit}` : 'pendente'}</code>
                      </div>
                    ))}
                  </>
                )}

                <div className="vpva-section-title">Amostras de Captura</div>
                <div style={{ display: 'flex', gap: 6, marginBottom: 6 }}>
                  <button
                    className={`vpva-btn ${galleryMode === 'recon' ? 'active' : ''}`}
                    onClick={() => setGalleryMode('recon')}
                  >
                    Reconstrução ({selectedZone.reconstruction_photos_count})
                  </button>
                  <button
                    className={`vpva-btn ${galleryMode === 'reference' ? 'active' : ''}`}
                    onClick={() => setGalleryMode('reference')}
                  >
                    Referência QA ({selectedZone.reference_photos_count})
                  </button>
                </div>
                {(galleryMode === 'recon'
                  ? selectedZone.reconstruction_photos.slice(0, 2)
                  : selectedZone.reference_photos.slice(0, 2)
                ).map((photo) => (
                  <img
                    key={photo.file}
                    className="vpva-thumb"
                    src={`/captures/casa-01/${selectedZoneId}/${photo.file}`}
                    alt={photo.file}
                  />
                ))}
              </>
            ) : selectedEntity ? (
              <>
                <div className="vpva-section-title">Entidade</div>
                <div style={{ fontSize: 13, fontWeight: 600, marginBottom: 6 }}>{selectedEntity.name}</div>
                <div className="vpva-kv">
                  <span>ID</span>
                  <code>{selectedEntity.id}</code>
                </div>
                <div className="vpva-kv">
                  <span>Classe</span>
                  <code>{selectedEntity.semanticClass}</code>
                </div>
                <div className="vpva-kv">
                  <span>Posição (m)</span>
                  <code>[{selectedEntity.transform.position.join(', ')}]</code>
                </div>
                <div className="vpva-kv">
                  <span>Escala</span>
                  <code>[{selectedEntity.transform.scale.join(', ')}]</code>
                </div>

                <div className="vpva-section-title">Representação Dupla</div>
                <div className="vpva-kv">
                  <span>Visual</span>
                  <code>{selectedEntity.visual.kind}</code>
                </div>
                <div className="vpva-kv">
                  <span>Colisão</span>
                  <code>
                    {selectedEntity.collision.kind} ({selectedEntity.collision.isStatic ? 'estática' : 'dinâmica'})
                  </code>
                </div>

                <div className="vpva-section-title">Integridade &amp; Evidência</div>
                <div className="vpva-kv">
                  <span>Tipo de Evidência</span>
                  <code>{selectedEntity.evidenceType}</code>
                </div>
                <div className="vpva-kv">
                  <span>Método</span>
                  <code>{selectedEntity.reconstructionMethod}</code>
                </div>
                <div className="vpva-kv">
                  <span>Confiança</span>
                  <code>{Math.round(selectedEntity.confidence * 100)}%</code>
                </div>
                <div className="vpva-kv">
                  <span>Estado</span>
                  <code>{selectedEntity.validationStatus}</code>
                </div>
                <div className="vpva-section-title">Origens ({selectedEntity.sourceRefs.length})</div>
                {selectedEntity.sourceRefs.map((ref) => (
                  <div key={ref} style={{ fontSize: 11, color: '#94a3b8', wordBreak: 'break-all' }}>
                    {ref}
                  </div>
                ))}
              </>
            ) : (
              <div style={{ fontSize: 12, color: '#94a3b8' }}>Selecione uma entidade na cena 3D.</div>
            )}
          </div>
        </aside>
      </main>

      <footer className="vpva-statusbar">
        <span>Unidade canónica: 1 unidade = 1 metro (Y-up right-handed) · Perfil: Viewer Leve (Intel UHD 620 / 12 GB RAM)</span>
        <span>Dataset: {manifest ? `${manifest.dataset_id} (${manifest.summary.kept_photos} fotos, ${manifest.summary.total_videos} vídeos)` : 'offline'}</span>
      </footer>
    </div>
  );
}
