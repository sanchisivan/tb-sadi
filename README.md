# Red TB

Web de consulta de servicios de tuberculosis, desarrollada en R/Shiny, JavaScript y Leaflet.

**Demostración publicada:** https://inerconi.anlis.gob.ar/shiny/tb-sadi/

La aplicación está pensada para uso en PC. El mapa permite buscar laboratorios, profesionales y referentes por ubicación, sector, complejidad, prestaciones y modalidad de recepción. La aplicación instalable para dispositivos móviles queda fuera de esta primera etapa.

## Funciones

- Mapa accesible desde el inicio, con agrupación de puntos y filtros.
- Fichas de servicios y orden por cercanía, con ubicación opcional o localidad manual.
- Apartado independiente de orientación clínica, con referencias a pautas nacionales.
- Guía temática y acceso a referentes provinciales.
- Formulario para proponer servicios, correcciones o bajas, con revisión previa a publicación.

## Datos de demostración

El repositorio incluye **26 registros ficticios**: 20 laboratorios, cuatro profesionales y dos referentes. Los nombres, prestaciones, sectores, complejidad y puntos de esos registros son ilustrativos y no deben utilizarse para derivaciones.

No se incluyen aportes recibidos, datos de pacientes, contactos privados de colaboradores ni accesos a servidores. Los registros operativos deben contar con una fuente y revisión institucional. La orientación clínica no constituye un diagnóstico ni una escala validada de probabilidad de tuberculosis.

## Ejecutar localmente

Requiere R con los paquetes `shiny`, `htmltools` y `jsonlite`:

```r
install.packages(c("shiny", "htmltools", "jsonlite"))
shiny::runApp("shiny-app")
```

El mapa utiliza recursos de Leaflet incluidos en el repositorio y teselas de OpenStreetMap, que requieren conexión. La geolocalización del navegador requiere un contexto seguro o localhost y permiso del usuario.

## Estructura

```text
shiny-app/
  app.R                       Aplicación Shiny
  R/storage.R                 Recepción y almacenamiento de aportes
  R/review_contributions.R     Revisión mediante acceso autorizado al servidor
  data/demo-services.json     Datos ficticios
  www/                        Interfaz y recursos públicos
tools/
  run_local.R                 Inicio local
  test_storage.R              Verificación del almacenamiento
docs/
  OPERACION.md                Almacenamiento, revisión y publicación
```

Los aportes se guardan fuera de `www`, en `shiny-app/private/` por defecto. Se puede elegir otro directorio mediante `TB_SADI_DATA_DIR`. Esa carpeta queda excluida de Git.

## Verificación

```text
Rscript tools/test_storage.R
node --check shiny-app/www/app.js
```

También se revisaron el mapa, los filtros, las fichas y el envío de un aporte sintético en la publicación de ANLIS. Los aportes pendientes no se incorporan al mapa automáticamente.

## Fuentes

- [Pautas técnicas de tuberculosis en Argentina, 2026](https://www.argentina.gob.ar/sites/default/files/pautas_tecnicas_de_tuberculosis_en_la_argentina_2026.pdf).
- [Guía técnica para laboratorios, 2025](https://www.argentina.gob.ar/sites/default/files/guia_tecnica_para_laboratorios_de_diagnostico_de_tb_en_argentina_2025.pdf).
- [Referentes provinciales de tuberculosis](https://www.argentina.gob.ar/salud/vih-its/tuberculosis-listado-de-referentes-provinciales).
- [OpenStreetMap](https://www.openstreetmap.org/copyright).

Las licencias de Leaflet y Leaflet.markercluster se conservan junto a sus recursos en `shiny-app/www/vendor/`.
