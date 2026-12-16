# Relatório de Curadoria e Organização — Captura `casa-01` (2026-12-16)

## Resumo Executivo

- **Fotografias brutas analisadas:** 373 (`1080x1920` JPEG)
- **Fotografias mantidas:** 294 (165.14 MiB)
- **Fotografias descartadas (desfoque, escuridão ou parede lisa sem detalhe):** 79 (41.32 MiB)
- **Vídeos MP4 mantidos:** 10 (942.67 MiB totais, configurados via Git LFS)

## Critérios Objectivos de Filtragem

1. Descarte automático de fotogramas com desfoque de movimento acentuado (`Grad < 3.3`), excepto `IMG_20261216_155910.jpg` validado visualmente como enquadramento amplo estrutural.
2. Descarte de fotogramas subexpostos/ruído escuro (`Mean < 40.0`).
3. Descarte de fotogramas sem textura útil / paredes lisas em grande plano (`Std < 18.0`).
4. Descarte de 3 fotogramas adicionais validados visualmente com arrastamento (`IMG_20261216_160435_1.jpg`, `IMG_20261216_160440.jpg`, `IMG_20261216_160556.jpg`).

## Distribuição por Zona (`captures/casa-01/`)

| Zona | Ambiente | Fotos Reconstrução | Fotos Referência | Vídeos | Duração Vídeo Total |
| --- | --- | ---: | ---: | ---: | ---: |
| `01-quintal-jardim-e-laje` | outdoor | 10 | 2 | 1 | 42.2s |
| `02-entrada-e-sala-estar-piso-branco` | indoor | 29 | 3 | 1 | 52.9s |
| `03-quarto-e-wc-azulejos-geometricos` | indoor | 73 | 6 | 1 | 88.7s |
| `04-quintal-portao-e-area-obras` | outdoor | 66 | 6 | 3 | 157.8s |
| `05-salao-principal-e-escada` | indoor | 62 | 6 | 3 | 155.1s |
| `06-quintal-fachada-grades-e-bananeira` | outdoor | 28 | 3 | 1 | 52.3s |

## Ficheiros Descartados

| Ficheiro | Zona | Grad | Std | Mean | Motivo |
| --- | --- | ---: | ---: | ---: | --- |
| `IMG_20261216_155915.jpg` | `02-entrada-e-sala-estar-piso-branco` | 1.07 | 7.75 | 153.9 | flat_wall_or_featureless(std=7.75), motion_blur(grad=1.07) |
| `IMG_20261216_155916.jpg` | `02-entrada-e-sala-estar-piso-branco` | 0.87 | 11.22 | 168.2 | flat_wall_or_featureless(std=11.22), motion_blur(grad=0.87) |
| `IMG_20261216_155920_1.jpg` | `02-entrada-e-sala-estar-piso-branco` | 1.85 | 13.27 | 93.0 | flat_wall_or_featureless(std=13.27), motion_blur(grad=1.85) |
| `IMG_20261216_155921.jpg` | `02-entrada-e-sala-estar-piso-branco` | 1.44 | 14.11 | 158.5 | flat_wall_or_featureless(std=14.11), motion_blur(grad=1.44) |
| `IMG_20261216_155921_1.jpg` | `02-entrada-e-sala-estar-piso-branco` | 2.09 | 27.68 | 154.0 | motion_blur(grad=2.09) |
| `IMG_20261216_155928.jpg` | `02-entrada-e-sala-estar-piso-branco` | 3.0 | 57.79 | 126.2 | motion_blur(grad=3.0) |
| `IMG_20261216_155929.jpg` | `02-entrada-e-sala-estar-piso-branco` | 3.12 | 45.09 | 64.7 | motion_blur(grad=3.12) |
| `IMG_20261216_155930.jpg` | `03-quarto-e-wc-azulejos-geometricos` | 2.77 | 36.08 | 93.9 | motion_blur(grad=2.77) |
| `IMG_20261216_155931_1.jpg` | `03-quarto-e-wc-azulejos-geometricos` | 2.84 | 36.85 | 75.8 | motion_blur(grad=2.84) |
| `IMG_20261216_155932.jpg` | `03-quarto-e-wc-azulejos-geometricos` | 3.07 | 47.18 | 107.4 | motion_blur(grad=3.07) |
| `IMG_20261216_155933.jpg` | `03-quarto-e-wc-azulejos-geometricos` | 2.83 | 38.56 | 83.0 | motion_blur(grad=2.83) |
| `IMG_20261216_155934.jpg` | `03-quarto-e-wc-azulejos-geometricos` | 2.34 | 29.87 | 92.2 | motion_blur(grad=2.34) |
| `IMG_20261216_155934_1.jpg` | `03-quarto-e-wc-azulejos-geometricos` | 2.18 | 27.24 | 91.5 | motion_blur(grad=2.18) |
| `IMG_20261216_155935.jpg` | `03-quarto-e-wc-azulejos-geometricos` | 2.41 | 18.6 | 92.2 | motion_blur(grad=2.41) |
| `IMG_20261216_155935_1.jpg` | `03-quarto-e-wc-azulejos-geometricos` | 2.26 | 18.63 | 93.0 | motion_blur(grad=2.26) |
| `IMG_20261216_155936.jpg` | `03-quarto-e-wc-azulejos-geometricos` | 2.31 | 33.05 | 78.7 | motion_blur(grad=2.31) |
| `IMG_20261216_155937_1.jpg` | `03-quarto-e-wc-azulejos-geometricos` | 2.46 | 34.51 | 92.8 | motion_blur(grad=2.46) |
| `IMG_20261216_155938.jpg` | `03-quarto-e-wc-azulejos-geometricos` | 2.57 | 37.22 | 51.4 | motion_blur(grad=2.57) |
| `IMG_20261216_155938_1.jpg` | `03-quarto-e-wc-azulejos-geometricos` | 1.46 | 11.0 | 38.8 | too_dark(mean=38.8), flat_wall_or_featureless(std=11.0), motion_blur(grad=1.46) |
| `IMG_20261216_155939.jpg` | `03-quarto-e-wc-azulejos-geometricos` | 2.91 | 25.77 | 99.1 | motion_blur(grad=2.91) |
| `IMG_20261216_155939_1.jpg` | `03-quarto-e-wc-azulejos-geometricos` | 2.41 | 39.6 | 89.5 | motion_blur(grad=2.41) |
| `IMG_20261216_155940.jpg` | `03-quarto-e-wc-azulejos-geometricos` | 2.53 | 42.98 | 57.9 | motion_blur(grad=2.53) |
| `IMG_20261216_155940_1.jpg` | `03-quarto-e-wc-azulejos-geometricos` | 2.54 | 52.43 | 52.5 | motion_blur(grad=2.54) |
| `IMG_20261216_155941.jpg` | `03-quarto-e-wc-azulejos-geometricos` | 2.8 | 33.59 | 45.4 | motion_blur(grad=2.8) |
| `IMG_20261216_155941_1.jpg` | `03-quarto-e-wc-azulejos-geometricos` | 3.06 | 35.65 | 57.2 | motion_blur(grad=3.06) |
| `IMG_20261216_155945_1.jpg` | `03-quarto-e-wc-azulejos-geometricos` | 2.45 | 24.68 | 128.4 | motion_blur(grad=2.45) |
| `IMG_20261216_155946.jpg` | `03-quarto-e-wc-azulejos-geometricos` | 2.01 | 20.35 | 141.9 | motion_blur(grad=2.01) |
| `IMG_20261216_155947_1.jpg` | `03-quarto-e-wc-azulejos-geometricos` | 1.19 | 10.72 | 146.1 | flat_wall_or_featureless(std=10.72), motion_blur(grad=1.19) |
| `IMG_20261216_155949_1.jpg` | `03-quarto-e-wc-azulejos-geometricos` | 2.35 | 31.19 | 155.6 | motion_blur(grad=2.35) |
| `IMG_20261216_155951.jpg` | `03-quarto-e-wc-azulejos-geometricos` | 2.69 | 24.68 | 141.1 | motion_blur(grad=2.69) |
| `IMG_20261216_155951_1.jpg` | `03-quarto-e-wc-azulejos-geometricos` | 2.05 | 19.34 | 144.4 | motion_blur(grad=2.05) |
| `IMG_20261216_155953.jpg` | `03-quarto-e-wc-azulejos-geometricos` | 2.56 | 40.56 | 157.6 | motion_blur(grad=2.56) |
| `IMG_20261216_155954.jpg` | `03-quarto-e-wc-azulejos-geometricos` | 1.88 | 9.9 | 44.0 | flat_wall_or_featureless(std=9.9), motion_blur(grad=1.88) |
| `IMG_20261216_155954_1.jpg` | `03-quarto-e-wc-azulejos-geometricos` | 2.6 | 38.34 | 59.4 | motion_blur(grad=2.6) |
| `IMG_20261216_155955.jpg` | `03-quarto-e-wc-azulejos-geometricos` | 2.26 | 14.56 | 32.5 | too_dark(mean=32.5), flat_wall_or_featureless(std=14.56), motion_blur(grad=2.26) |
| `IMG_20261216_155955_1.jpg` | `03-quarto-e-wc-azulejos-geometricos` | 2.55 | 8.0 | 39.0 | too_dark(mean=39.0), flat_wall_or_featureless(std=8.0), motion_blur(grad=2.55) |
| `IMG_20261216_155956.jpg` | `03-quarto-e-wc-azulejos-geometricos` | 2.49 | 10.49 | 46.6 | flat_wall_or_featureless(std=10.49), motion_blur(grad=2.49) |
| `IMG_20261216_155956_1.jpg` | `03-quarto-e-wc-azulejos-geometricos` | 2.58 | 8.06 | 51.2 | flat_wall_or_featureless(std=8.06), motion_blur(grad=2.58) |
| `IMG_20261216_155956_2.jpg` | `03-quarto-e-wc-azulejos-geometricos` | 2.41 | 12.92 | 39.1 | too_dark(mean=39.1), flat_wall_or_featureless(std=12.92), motion_blur(grad=2.41) |
| `IMG_20261216_155957.jpg` | `03-quarto-e-wc-azulejos-geometricos` | 2.28 | 13.34 | 28.7 | too_dark(mean=28.7), flat_wall_or_featureless(std=13.34), motion_blur(grad=2.28) |
| `IMG_20261216_155958.jpg` | `03-quarto-e-wc-azulejos-geometricos` | 2.62 | 12.85 | 28.9 | too_dark(mean=28.9), flat_wall_or_featureless(std=12.85), motion_blur(grad=2.62) |
| `IMG_20261216_155958_1.jpg` | `03-quarto-e-wc-azulejos-geometricos` | 2.83 | 17.92 | 36.6 | too_dark(mean=36.6), flat_wall_or_featureless(std=17.92), motion_blur(grad=2.83) |
| `IMG_20261216_155959.jpg` | `03-quarto-e-wc-azulejos-geometricos` | 2.9 | 20.1 | 54.2 | motion_blur(grad=2.9) |
| `IMG_20261216_160000.jpg` | `03-quarto-e-wc-azulejos-geometricos` | 3.17 | 51.75 | 119.3 | motion_blur(grad=3.17) |
| `IMG_20261216_160000_1.jpg` | `03-quarto-e-wc-azulejos-geometricos` | 1.06 | 20.35 | 241.5 | motion_blur(grad=1.06) |
| `IMG_20261216_160001.jpg` | `03-quarto-e-wc-azulejos-geometricos` | 3.08 | 45.55 | 111.8 | motion_blur(grad=3.08) |
| `IMG_20261216_160001_1.jpg` | `03-quarto-e-wc-azulejos-geometricos` | 2.39 | 21.35 | 142.1 | motion_blur(grad=2.39) |
| `IMG_20261216_160002.jpg` | `03-quarto-e-wc-azulejos-geometricos` | 2.74 | 19.1 | 142.5 | motion_blur(grad=2.74) |
| `IMG_20261216_160004_1.jpg` | `03-quarto-e-wc-azulejos-geometricos` | 3.2 | 40.19 | 131.8 | motion_blur(grad=3.2) |
| `IMG_20261216_160012_1.jpg` | `03-quarto-e-wc-azulejos-geometricos` | 2.22 | 19.1 | 110.9 | motion_blur(grad=2.22) |
| `IMG_20261216_160019_1.jpg` | `03-quarto-e-wc-azulejos-geometricos` | 1.66 | 15.43 | 182.7 | flat_wall_or_featureless(std=15.43), motion_blur(grad=1.66) |
| `IMG_20261216_160020.jpg` | `03-quarto-e-wc-azulejos-geometricos` | 1.49 | 8.12 | 173.2 | flat_wall_or_featureless(std=8.12), motion_blur(grad=1.49) |
| `IMG_20261216_160020_1.jpg` | `03-quarto-e-wc-azulejos-geometricos` | 2.11 | 29.07 | 163.0 | motion_blur(grad=2.11) |
| `IMG_20261216_160021.jpg` | `03-quarto-e-wc-azulejos-geometricos` | 3.03 | 27.0 | 157.2 | motion_blur(grad=3.03) |
| `IMG_20261216_160046.jpg` | `03-quarto-e-wc-azulejos-geometricos` | 1.11 | 17.2 | 177.3 | flat_wall_or_featureless(std=17.2), motion_blur(grad=1.11) |
| `IMG_20261216_160046_1.jpg` | `03-quarto-e-wc-azulejos-geometricos` | 1.68 | 12.65 | 174.8 | flat_wall_or_featureless(std=12.65), motion_blur(grad=1.68) |
| `IMG_20261216_160047.jpg` | `03-quarto-e-wc-azulejos-geometricos` | 2.18 | 51.8 | 155.1 | motion_blur(grad=2.18) |
| `IMG_20261216_160407_1.jpg` | `05-salao-principal-e-escada` | 3.16 | 29.43 | 59.7 | motion_blur(grad=3.16) |
| `IMG_20261216_160423.jpg` | `05-salao-principal-e-escada` | 3.27 | 61.6 | 157.0 | motion_blur(grad=3.27) |
| `IMG_20261216_160435_1.jpg` | `05-salao-principal-e-escada` | 7.84 | 72.34 | 115.1 | manual_visual_blur_check |
| `IMG_20261216_160436.jpg` | `05-salao-principal-e-escada` | 3.28 | 46.27 | 156.8 | motion_blur(grad=3.28) |
| `IMG_20261216_160440.jpg` | `05-salao-principal-e-escada` | 3.43 | 30.98 | 123.8 | manual_visual_blur_check |
| `IMG_20261216_160442.jpg` | `05-salao-principal-e-escada` | 2.33 | 27.86 | 135.1 | motion_blur(grad=2.33) |
| `IMG_20261216_160443.jpg` | `05-salao-principal-e-escada` | 2.38 | 28.83 | 115.3 | motion_blur(grad=2.38) |
| `IMG_20261216_160454.jpg` | `05-salao-principal-e-escada` | 2.06 | 41.53 | 159.1 | motion_blur(grad=2.06) |
| `IMG_20261216_160454_1.jpg` | `05-salao-principal-e-escada` | 2.09 | 38.73 | 183.6 | motion_blur(grad=2.09) |
| `IMG_20261216_160455.jpg` | `05-salao-principal-e-escada` | 2.92 | 49.4 | 160.4 | motion_blur(grad=2.92) |
| `IMG_20261216_160456.jpg` | `05-salao-principal-e-escada` | 3.09 | 42.41 | 110.9 | motion_blur(grad=3.09) |
| `IMG_20261216_160524.jpg` | `05-salao-principal-e-escada` | 2.73 | 43.62 | 134.0 | motion_blur(grad=2.73) |
| `IMG_20261216_160527.jpg` | `05-salao-principal-e-escada` | 3.26 | 50.74 | 94.4 | motion_blur(grad=3.26) |
| `IMG_20261216_160539.jpg` | `05-salao-principal-e-escada` | 2.43 | 26.21 | 28.9 | too_dark(mean=28.9), motion_blur(grad=2.43) |
| `IMG_20261216_160539_1.jpg` | `05-salao-principal-e-escada` | 1.65 | 20.54 | 26.9 | too_dark(mean=26.9), motion_blur(grad=1.65) |
| `IMG_20261216_160540.jpg` | `05-salao-principal-e-escada` | 2.7 | 42.81 | 123.9 | motion_blur(grad=2.7) |
| `IMG_20261216_160556.jpg` | `05-salao-principal-e-escada` | 3.58 | 44.16 | 62.5 | manual_visual_blur_check |
| `IMG_20261216_160836.jpg` | `02-entrada-e-sala-estar-piso-branco` | 3.22 | 33.63 | 134.4 | motion_blur(grad=3.22) |
| `IMG_20261216_160837_1.jpg` | `02-entrada-e-sala-estar-piso-branco` | 2.95 | 46.74 | 125.7 | motion_blur(grad=2.95) |
| `IMG_20261216_160840.jpg` | `02-entrada-e-sala-estar-piso-branco` | 2.57 | 18.03 | 132.5 | motion_blur(grad=2.57) |
| `IMG_20261216_160841.jpg` | `02-entrada-e-sala-estar-piso-branco` | 1.55 | 14.93 | 129.2 | flat_wall_or_featureless(std=14.93), motion_blur(grad=1.55) |
| `IMG_20261216_160842.jpg` | `02-entrada-e-sala-estar-piso-branco` | 2.19 | 26.29 | 141.5 | motion_blur(grad=2.19) |
