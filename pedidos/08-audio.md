# Missão M08 — Áudio Espacial e Análise Acústica

**Contrato aplicável:** [`00-master.md`](00-master.md) | **Pré-requisito:** M07 (`PASS`)

## Objectivo
Implementar `services/audio/` e integração com **Web Audio API** para classificar eventos acústicos com níveis explícitos de confiança e posicionar emissores de áudio espacializados apenas quando suportado por evidência suficiente.

## Critérios de Conclusão
1. Eventos sonoros etiquetados com pontuação de confiança (sem falsas certezas geométricas a partir de áudio estéreo isolado).
2. Emissores espaciais sincronizados com as coordenadas métricas do Scene Core.
3. Testes funcionais de reprodução, atenuação espacial e não-regressão do motor 3D.
