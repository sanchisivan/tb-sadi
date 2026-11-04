# Red TB

Web de consulta de servicios de tuberculosis, desarrollada en R/Shiny, JavaScript y Leaflet.

**Demostración publicada:** https://inerconi.anlis.gob.ar/shiny/tb-sadi/

La aplicación está pensada para uso en PC. El mapa permite buscar laboratorios, profesionales y referentes por ubicación, sector, complejidad, prestaciones y modalidad de recepción. La aplicación instalable para dispositivos móviles queda fuera de esta primera etapa.

## Funciones

- Identidad visual por sección, íconos temáticos y efectos de navegación y tarjetas que respetan la preferencia de movimiento reducido.
- Mapa accesible desde el inicio, con agrupación de puntos, íconos por tipo de servicio, filtros y zoom con la rueda del mouse.
- Búsqueda mientras se escribe, con sugerencias de provincias y 4.022 localidades del catálogo oficial de Georef. Elegir una provincia filtra sus servicios; elegir una localidad filtra y centra el mapa. Si no hay servicios allí, se puede consultar la cercanía.
- Fichas de servicios y orden por cercanía, con ubicación opcional o localidad manual.
- Pestaña «Sobre la tuberculosis» con aspectos generales, síntomas, transmisión, prevención, diagnóstico y tratamiento, con fuentes oficiales por tema.
- Asistente independiente de orientación clínica, con selección de grupo de edad, respuestas explícitas (sí, no, sin evaluar), prioridad actualizada y resumen editable. Utiliza criterios de hospitalización para adultos de las pautas nacionales; la consulta pediátrica tiene un acceso separado a su capítulo. No genera un puntaje diagnóstico y requiere validación institucional.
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
node --check shiny-app/www/clinical-ui.js
node tools/test_interface.cjs
```

También se revisaron el mapa, los filtros, las fichas y el envío de un aporte sintético en la publicación de ANLIS. Los aportes pendientes no se incorporan al mapa automáticamente.

Las pruebas de interfaz cubren la distinción provincia/localidad, búsquedas sin tilde, localidades sin servicios y la prioridad de los criterios clínicos sobre las respuestas pendientes. Una condición sin evaluar nunca se trata como respuesta negativa. El recorrido clínico usa botones sin enlaces a los valores de entrada de Shiny; las respuestas solo se mantienen en memoria de la página.

## Fuentes

- [Pautas técnicas de tuberculosis en Argentina, 2026](https://www.argentina.gob.ar/sites/default/files/pautas_tecnicas_de_tuberculosis_en_la_argentina_2026.pdf).
- [Guía práctica para el diagnóstico y tratamiento en el primer nivel de atención, 2019](https://drive.google.com/file/d/1yCNqwpiDlPga7M2UrAadYMj1BiCpF_Tj/view), Salud de la Nación. Referencia complementaria; no reemplaza las pautas de 2026.
- [Guía técnica para laboratorios, 2025](https://www.argentina.gob.ar/sites/default/files/guia_tecnica_para_laboratorios_de_diagnostico_de_tb_en_argentina_2025.pdf).
- [Referentes provinciales de tuberculosis](https://www.argentina.gob.ar/salud/vih-its/tuberculosis-listado-de-referentes-provinciales).
- [OpenStreetMap](https://www.openstreetmap.org/copyright).
- [Georef](https://www.argentina.gob.ar/georef): catálogo público de localidades censales, consultado el 3 de noviembre de 2026 mediante `localidades-censales?max=5000&campos=id,nombre,provincia,centroide`. `www/localities.js` conserva únicamente identificador, nombre, provincia y centroide; sus coordenadas no son direcciones de servicios.

Las licencias de Leaflet y Leaflet.markercluster se conservan junto a sus recursos en `shiny-app/www/vendor/`.
