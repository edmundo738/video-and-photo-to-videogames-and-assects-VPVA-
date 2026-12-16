# Missão M09 — Exportação de Assets e Pacotes de Cena (GLB)

**Contrato aplicável:** [`00-master.md`](00-master.md) | **Pré-requisito:** M08 (`PASS`)

## Objectivo
Permitir exportar objectos isolados e ambientes completos em formato **GLB** (escala em metros, materiais, hierarquia e metadados de colisão/proveniência), prontos para jogos, simuladores e ferramentas 3D externas.

## Critérios de Conclusão
1. Ficheiros `.glb` exportados validam sem erros estruturais e preservam escala métrica e orientações canónicas.
2. Re-importação no viewport VPVA reproduz geometria e materiais sem perda ou regressão.
3. Documentação de integração para motores externos e entrega completa dos artefactos.
