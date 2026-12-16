# Missões M04 & M05 — Profundidade, Malhas e Reconstrução Neural

**Contrato aplicável:** [`00-master.md`](00-master.md) | **Pré-requisito:** M03 (`PASS`)

## Objectivo
- **M04:** Reconstrução densa MVS, processamento de nuvens de pontos e geração de malhas geométricas com **Open3D**, calibradas à escala real em metros via `measurements.json`.
- **M05:** Experimentos de representação neural (**Nerfstudio** / Gaussian Splatting) para representação visual separada da malha geométrica de colisão.

## Critérios de Conclusão
1. Separação explícita entre representação visual (splats/texturas) e malha geométrica métrica.
2. Medição quantitativa de erro geométrico (Chamfer Distance via Open3D + erros métricos vs `measurements.json`).
3. Comparação visual automática (Nível 1) contra imagens independentes de `reference/` e auditoria independente (Nível 4).
