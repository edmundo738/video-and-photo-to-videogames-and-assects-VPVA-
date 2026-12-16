# Dataset `casa-01` (2026-12-16)

Primeiro conjunto de captura real do projecto VPVA, cobrindo 6 zonas interiores e exteriores conectadas de uma residência.

## Estrutura de Cada Zona

```
<zona>/
├── photos/            # Fotografias nítidas para reconstrução SfM / MVS / Splats
├── reference/         # Fotografias independentes (NÃO usar na reconstrução; apenas QA)
├── videos/            # Vídeos walkthrough em MP4 (rastreados com Git LFS)
├── measurements.json  # Template para medições métricas reais (em metros)
└── README.md          # Descrição da zona e inventário
```

## Resumo do Inventário

- **Índice completo:** [`manifest.json`](manifest.json)
- **Relatório de curadoria:** [`../../reports/capture-curation-report.md`](../../reports/capture-curation-report.md)
- **Fotografias mantidas:** 294 (`268` em `photos/` + `26` em `reference/`), resolução `1080x1920`
- **Fotografias descartadas:** 79 (desfoque de movimento, subexposição ou ausência de detalhe)
- **Vídeos mantidos:** 10 ficheiros `.mp4` (549.0s totais / 942.67 MiB via Git LFS)

## Próximo Passo de Campo

Preencher os valores reais em metros nos ficheiros `measurements.json` de cada zona (ex.: largura de portas, lado de azulejos, largura do pilar, altura do muro) para permitir a calibração métrica da escala (M03–M04) e validação geométrica (Nível 2).
