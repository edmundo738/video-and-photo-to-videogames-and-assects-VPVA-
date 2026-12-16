# Missão M00 — Auditoria, Arquitectura e Fundação Técnica

**Contrato aplicável:** [`00-master.md`](00-master.md)

## Objectivo
Estabelecer e validar a fundação técnica do repositório VPVA antes de iniciar qualquer módulo de reconstrução ou interface 3D complexa.

## Condições de Entrada
- Repositório inicializado com a estrutura modular (`apps/`, `packages/`, `services/`, `tests/`, `captures/`, `docs/`, `pedidos/`, `reports/`).
- Dataset real `captures/casa-01/` curado, organizado por zonas e indexado em `manifest.json`.
- Git LFS configurado para ficheiros binários pesados (`.mp4`, `.glb`, `.ply`, `.splat`).

## Alterações Permitidas
- Configuração do monorepo TypeScript (`package.json`, `tsconfig.base.json`, workspaces).
- Definição de convenções de coordenadas (sistema métrico `m`, Y-up right-handed), schemas base em `packages/core`, e setup inicial de testes e lint.
- Verificação do ambiente Python para futuros workers (`services/reconstruction/`).

## Critérios Objectivos de Conclusão
1. `npm install` e verificação de tipos (`tsc --noEmit`) executam sem erros nos workspaces base.
2. Schema canónico de cena (`SceneDocument`, `ZoneCapture`, `ReconstructedEntity`) validado por testes unitários.
3. Documentação de arquitectura, convenção de coordenadas e perfis de hardware completa em `docs/`.
4. Relatório baseline registado em `reports/`.

## Estado Esperado para Avançar
Apenas **`PASS`** permite iniciar [`02-viewport.md`](02-viewport.md) (M01).
