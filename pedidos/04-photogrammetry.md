# Missão M03 — Fotogrametria SfM e Posicionamento de Câmaras

**Contrato aplicável:** [`00-master.md`](00-master.md) | **Pré-requisito:** M02 (`PASS`)

## Objectivo
Integrar o worker Python com **COLMAP** (`services/reconstruction/`) para estimar poses de câmara e nuvem de pontos esparsa (SfM) a partir das fotografias de reconstrução (`photos/`), mantendo as imagens de `reference/` rigorosamente excluídas.

## Critérios de Conclusão
1. Execução assíncrona em worker sem bloquear o Editor.
2. Exportação das poses estimadas de câmara e nuvem esparsa alinhada à convenção canónica do Scene Core.
3. Sobreposição e comparação de re-projecção com câmaras estimadas + testes de regressão.
