# Missão M10 — Testes Gerais de Regressão e Auditoria Final

**Contrato aplicável:** [`00-master.md`](00-master.md) | **Pré-requisito:** M09 (`PASS`)

## Objectivo
Executar a bateria completa de regressão (Níveis 1, 2, 3 e 4) sobre o primeiro espaço real completo (`captures/casa-01/`) e comprovar com evidências mensuráveis que o sistema cumpre todos os requisitos do Contrato Mestre.

## Critérios de Conclusão
1. Zero defeitos graves na auditoria visual independente (Nível 4) usando imagens de `reference/`.
2. Erro geométrico medido contra `measurements.json` e Open3D dentro das tolerâncias definidas.
3. Navegação em primeira pessoa com colisões Rapier 3D e exportação `.glb` validadas de ponta a ponta.
