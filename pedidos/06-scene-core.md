# Missão M06 — Scene Core e Organização Semântica do Mundo 3D

**Contrato aplicável:** [`00-master.md`](00-master.md) | **Pré-requisito:** M05 (`PASS`)

## Objectivo
Consolidar `packages/core/` para organizar hierarquicamente divisões, paredes, portas, janelas, mobiliário, materiais, fontes de evidência, método de reconstrução e estado de confiança (`observed` | `estimated` | `generated`).

## Critérios de Conclusão
1. Cada entidade preserva posição, rotação, escala em metros, geometria, materiais e referências de origem.
2. Adaptadores de IA desacoplados e substituíveis para segmentação/identificação semântica.
3. Persistência e recarga determinística da cena sem perda de metadados ou regressão visual.
