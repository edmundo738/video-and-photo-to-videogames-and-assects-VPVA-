# Missão M02 — Importação de Média e Metadados

**Contrato aplicável:** [`00-master.md`](00-master.md) | **Pré-requisito:** M01 (`PASS`)

## Objectivo
Implementar o pipeline de importação de fotografias, vídeos, áudio, medições físicas (`measurements.json`) e manifestos de captura como [`captures/casa-01/manifest.json`](../captures/casa-01/manifest.json), com extracção não bloqueante de frames chave e filtragem automática de desfoque.

## Critérios de Conclusão
1. Importação e indexação do dataset `captures/casa-01/` sem bloquear o loop de renderização.
2. Validação automática de resolução, orientação, EXIF e métricas de nitidez.
3. Testes funcionais e de regressão visual da biblioteca de projectos no Editor.
