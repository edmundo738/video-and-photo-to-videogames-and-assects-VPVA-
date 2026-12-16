# Missão M07 — Física, Colisões e Simulação em Primeira Pessoa

**Contrato aplicável:** [`00-master.md`](00-master.md) | **Pré-requisito:** M06 (`PASS`)

## Objectivo
Integrar **Rapier 3D** (`packages/physics/`) com passo fixo `1/60s` e unidades em metros para validar fisicamente os espaços reconstruídos através de uma câmara/cápsula em primeira pessoa.

## Critérios de Conclusão
1. Paredes, portas fechadas e mobiliário bloqueiam correctamente o movimento sem atravessamentos (tunneling).
2. Portas abertas e zonas transitáveis permitem navegação contínua em primeira pessoa.
3. Todos os testes do Nível 3 (Simulação) executados com evidências e sem regressão visual/geométrica.
